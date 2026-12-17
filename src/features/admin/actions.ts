'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database.types';

type AdminActionType = Database['public']['Enums']['admin_action_type'];

export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { isAdmin: false as const, user: null, supabase };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, role, is_banned, full_name, university_email')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'ADMIN' || profile.is_banned) {
    return { isAdmin: false as const, user, supabase };
  }

  return { isAdmin: true as const, user, profile, supabase };
}

async function logAdminAction(
  adminId: string,
  action: AdminActionType,
  targetEntityType: 'USER' | 'LISTING' | 'REPORT',
  targetEntityId: string,
  reasonNote?: string
) {
  const supabase = await createClient();
  const { error } = await supabase.from('admin_audit_logs').insert({
    admin_id: adminId,
    action,
    target_entity_type: targetEntityType,
    target_entity_id: targetEntityId,
    reason_note: reasonNote?.trim() || null,
  });

  if (error) {
    console.error('Failed to write audit log:', error.message);
  }
}

export async function getAdminOverviewStats() {
  const auth = await requireAdmin();
  if (!auth.isAdmin) {
    return null;
  }

  const [usersRes, activeListingsRes, pendingReportsRes, completedRes, logsRes] =
    await Promise.all([
      auth.supabase.from('profiles').select('id, is_banned', { count: 'exact' }),
      auth.supabase
        .from('listings')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'AVAILABLE'),
      auth.supabase
        .from('listing_reports')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'PENDING'),
      auth.supabase
        .from('listings')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'COMPLETED'),
      auth.supabase
        .from('admin_audit_logs')
        .select('id', { count: 'exact', head: true }),
    ]);

  const bannedUsers = (usersRes.data || []).filter((u) => u.is_banned).length;

  return {
    totalUsers: usersRes.count || 0,
    bannedUsers,
    activeListings: activeListingsRes.count || 0,
    pendingReports: pendingReportsRes.count || 0,
    completedExchanges: completedRes.count || 0,
    totalAuditLogs: logsRes.count || 0,
  };
}

export async function getAllUsers() {
  const auth = await requireAdmin();
  if (!auth.isAdmin) {
    return { users: [], error: 'Unauthorized' };
  }

  const { data, error } = await auth.supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return { users: [], error: error.message };
  }

  return { users: data || [], error: null };
}

export async function toggleUserBan(userId: string, ban: boolean, reason?: string) {
  const auth = await requireAdmin();
  if (!auth.isAdmin) {
    return { success: false, error: 'Unauthorized' };
  }
  if (userId === auth.user.id) {
    return { success: false, error: 'You cannot suspend your own account.' };
  }

  const { error } = await auth.supabase
    .from('profiles')
    .update({ is_banned: ban, updated_at: new Date().toISOString() })
    .eq('id', userId);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminAction(
    auth.user.id,
    ban ? 'BAN_USER' : 'UNBAN_USER',
    'USER',
    userId,
    reason || (ban ? 'Suspended by campus administrator' : 'Reinstated by campus administrator')
  );

  revalidatePath('/admin');
  revalidatePath('/admin/users');
  revalidatePath('/admin/audit-logs');
  return { success: true };
}

export async function toggleUserVerification(userId: string, verified: boolean) {
  const auth = await requireAdmin();
  if (!auth.isAdmin) {
    return { success: false, error: 'Unauthorized' };
  }

  const { error } = await auth.supabase
    .from('profiles')
    .update({ is_verified: verified, updated_at: new Date().toISOString() })
    .eq('id', userId);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminAction(
    auth.user.id,
    'VERIFY_USER',
    'USER',
    userId,
    verified ? 'Verified student status' : 'Removed verified badge'
  );

  revalidatePath('/admin/users');
  revalidatePath('/admin/audit-logs');
  return { success: true };
}

export async function toggleUserRole(userId: string, nextRole: 'STUDENT' | 'ADMIN') {
  const auth = await requireAdmin();
  if (!auth.isAdmin) {
    return { success: false, error: 'Unauthorized' };
  }
  if (userId === auth.user.id && nextRole !== 'ADMIN') {
    return { success: false, error: 'You cannot demote yourself.' };
  }

  const { error } = await auth.supabase
    .from('profiles')
    .update({ role: nextRole, updated_at: new Date().toISOString() })
    .eq('id', userId);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminAction(
    auth.user.id,
    nextRole === 'ADMIN' ? 'PROMOTE_ADMIN' : 'DEMOTE_ADMIN',
    'USER',
    userId,
    `Role changed to ${nextRole}`
  );

  revalidatePath('/admin/users');
  revalidatePath('/admin/audit-logs');
  return { success: true };
}

export async function getModerationQueue() {
  const auth = await requireAdmin();
  if (!auth.isAdmin) {
    return { reports: [], listings: [], error: 'Unauthorized' };
  }

  const [reportsRes, listingsRes] = await Promise.all([
    auth.supabase
      .from('listing_reports')
      .select(`
        *,
        reporter:profiles!listing_reports_reporter_id_fkey (
          full_name,
          university_email
        ),
        listings!listing_reports_listing_id_fkey (
          id,
          title,
          description,
          images,
          listing_type,
          price,
          status,
          campus_spot,
          profiles!listings_user_id_fkey (
            full_name,
            university_email
          )
        )
      `)
      .order('created_at', { ascending: false }),
    auth.supabase
      .from('listings')
      .select(`
        *,
        profiles!listings_user_id_fkey (
          full_name,
          university_email
        ),
        categories!listings_category_id_fkey (
          name
        )
      `)
      .order('created_at', { ascending: false })
      .limit(50),
  ]);

  return {
    reports: reportsRes.data || [],
    listings: listingsRes.data || [],
    error: reportsRes.error?.message || listingsRes.error?.message || null,
  };
}

export async function dismissReport(reportId: string, note?: string) {
  const auth = await requireAdmin();
  if (!auth.isAdmin) {
    return { success: false, error: 'Unauthorized' };
  }

  const { error } = await auth.supabase
    .from('listing_reports')
    .update({ status: 'DISMISSED' })
    .eq('id', reportId);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminAction(
    auth.user.id,
    'DISMISS_REPORT',
    'REPORT',
    reportId,
    note || 'Approved listing & cleared flag'
  );

  revalidatePath('/admin');
  revalidatePath('/admin/listings');
  revalidatePath('/admin/audit-logs');
  return { success: true };
}

export async function forceDelistListing(listingId: string, reportId?: string, reason?: string) {
  const auth = await requireAdmin();
  if (!auth.isAdmin) {
    return { success: false, error: 'Unauthorized' };
  }

  const { error } = await auth.supabase
    .from('listings')
    .update({ status: 'ARCHIVED', updated_at: new Date().toISOString() })
    .eq('id', listingId);

  if (error) {
    return { success: false, error: error.message };
  }

  if (reportId) {
    await auth.supabase
      .from('listing_reports')
      .update({ status: 'RESOLVED' })
      .eq('id', reportId);

    await logAdminAction(
      auth.user.id,
      'RESOLVE_REPORT',
      'REPORT',
      reportId,
      reason || 'Resolved report by delisting item'
    );
  }

  await logAdminAction(
    auth.user.id,
    'REMOVE_LISTING',
    'LISTING',
    listingId,
    reason || 'Force delisted by moderator'
  );

  revalidatePath('/browse');
  revalidatePath('/swap');
  revalidatePath('/buy-free');
  revalidatePath('/admin');
  revalidatePath('/admin/listings');
  revalidatePath('/admin/audit-logs');
  return { success: true };
}

export async function restoreListing(listingId: string, reason?: string) {
  const auth = await requireAdmin();
  if (!auth.isAdmin) {
    return { success: false, error: 'Unauthorized' };
  }

  const { error } = await auth.supabase
    .from('listings')
    .update({ status: 'AVAILABLE', updated_at: new Date().toISOString() })
    .eq('id', listingId);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminAction(
    auth.user.id,
    'RESTORE_LISTING',
    'LISTING',
    listingId,
    reason || 'Restored listing to campus feed'
  );

  revalidatePath('/browse');
  revalidatePath('/admin/listings');
  revalidatePath('/admin/audit-logs');
  return { success: true };
}

export async function getAuditLogs() {
  const auth = await requireAdmin();
  if (!auth.isAdmin) {
    return { logs: [], error: 'Unauthorized' };
  }

  const { data, error } = await auth.supabase
    .from('admin_audit_logs')
    .select(`
      *,
      admin:profiles!admin_audit_logs_admin_id_fkey (
        full_name,
        university_email
      )
    `)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    return { logs: [], error: error.message };
  }

  return { logs: data || [], error: null };
}
