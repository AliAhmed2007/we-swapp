'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database.types';

type ListingType = Database['public']['Enums']['listing_type'];

export interface StudentBadge {
  id: string;
  label: string;
  description: string;
  emoji: string;
  tier: 'emerald' | 'blue' | 'amber' | 'purple';
}

export async function getMyProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { profile: null, error: 'Not authenticated' };
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) {
    return { profile: null, error: error.message };
  }

  return { profile, error: null };
}

export async function updateMyProfile(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const fullName = ((formData.get('full_name') as string) || '').trim();
  const phoneNumber = ((formData.get('phone_number') as string) || '').trim() || null;
  const campusLocation = ((formData.get('campus_location') as string) || '').trim() || null;
  const bio = ((formData.get('bio') as string) || '').trim() || null;

  if (!fullName || fullName.length < 2) {
    return { success: false, error: 'Full name must be at least 2 characters.' };
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: fullName,
      phone_number: phoneNumber,
      campus_location: campusLocation,
      bio,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id);

  if (error) {
    console.error('Error updating profile:', error);
    return { success: false, error: 'Failed to update profile.' };
  }

  revalidatePath('/profile');
  revalidatePath('/browse');
  return { success: true };
}

export async function getUserImpactAndBadges(userId: string) {
  const supabase = await createClient();

  const [{ data: logs }, { data: profile }] = await Promise.all([
    supabase
      .from('transaction_impact_logs')
      .select(`
        waste_diverted_kg,
        money_saved_estimated,
        transaction_type,
        categories (
          slug
        )
      `)
      .eq('seller_id', userId),
    supabase
      .from('profiles')
      .select('is_verified, role')
      .eq('id', userId)
      .single(),
  ]);

  const safeLogs = logs || [];
  const totalExchanges = safeLogs.length;
  const totalWasteKg = safeLogs.reduce((sum, l) => sum + Number(l.waste_diverted_kg || 0), 0);
  const totalMoneySaved = safeLogs.reduce((sum, l) => sum + Number(l.money_saved_estimated || 0), 0);
  const totalCo2Avoided =
    Math.round(
      safeLogs.reduce((sum, l) => {
        const w = Number(l.waste_diverted_kg || 0);
        const slug = ((l.categories as { slug?: string } | null)?.slug || '').toLowerCase();
        if (slug.includes('electronic')) return sum + 30;
        if (slug.includes('textbook') || slug.includes('study') || slug.includes('school')) {
          return sum + w * 1.8;
        }
        return sum + w * 2.0;
      }, 0) * 10
    ) / 10;
  const swapCount = safeLogs.filter((l) => l.transaction_type === 'SWAP').length;
  const donateCount = safeLogs.filter((l) => l.transaction_type === 'DONATE').length;

  const badges: StudentBadge[] = [];

  if (profile?.is_verified) {
    badges.push({
      id: 'verified',
      label: 'Verified Student',
      description: 'Confirmed campus community member',
      emoji: '🎓',
      tier: 'blue',
    });
  }
  if (totalExchanges >= 1) {
    badges.push({
      id: 'first-exchange',
      label: 'First Exchange',
      description: 'Completed at least 1 campus exchange',
      emoji: '🤝',
      tier: 'emerald',
    });
  }
  if (swapCount >= 2 || totalExchanges >= 3) {
    badges.push({
      id: 'super-swapper',
      label: 'Super Swapper',
      description: 'Active circular-economy trader on campus',
      emoji: '🔁',
      tier: 'purple',
    });
  }
  if (donateCount >= 1) {
    badges.push({
      id: 'generous-donor',
      label: 'Generous Donor',
      description: 'Donated free items to fellow students',
      emoji: '🎁',
      tier: 'amber',
    });
  }
  if (totalWasteKg >= 10) {
    badges.push({
      id: 'eco-champion',
      label: 'Eco Champion',
      description: 'Diverted 10+ kg of campus waste from landfills',
      emoji: '🌱',
      tier: 'emerald',
    });
  }

  return {
    totalExchanges,
    totalWasteKg,
    totalMoneySaved,
    totalCo2Avoided,
    swapCount,
    donateCount,
    badges,
  };
}

export async function getSavedSearches() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { searches: [], error: 'Not authenticated' };
  }

  const { data, error } = await supabase
    .from('saved_searches')
    .select(`
      *,
      categories (
        name
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return { searches: [], error: error.message };
  }

  return { searches: data || [], error: null };
}

export async function saveSearch(input: {
  label: string;
  query?: string | null;
  listingType?: ListingType | null;
  categoryId?: number | null;
  maxPrice?: number | null;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Sign in to save searches.' };
  }

  const { error } = await supabase.from('saved_searches').insert({
    user_id: user.id,
    label: input.label.trim() || 'Campus Search',
    query: input.query || null,
    listing_type: input.listingType || null,
    category_id: input.categoryId || null,
    max_price: input.maxPrice ?? null,
  });

  if (error) {
    console.error('Error saving search:', error);
    return { success: false, error: 'Could not save search.' };
  }

  revalidatePath('/profile');
  return { success: true };
}

export async function deleteSavedSearch(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const { error } = await supabase
    .from('saved_searches')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) {
    return { success: false, error: 'Failed to delete saved search.' };
  }

  revalidatePath('/profile');
  return { success: true };
}
