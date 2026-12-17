import { getAllUsers, requireAdmin } from '@/features/admin/actions';
import { UserManagementTable } from '@/features/admin/components/user-management-table';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const [auth, { users }] = await Promise.all([requireAdmin(), getAllUsers()]);

  if (!auth.isAdmin) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">User Management</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Verify student accounts, assign campus moderators, or suspend policy violators
        </p>
      </div>

      <UserManagementTable initialUsers={users} currentAdminId={auth.user.id} />
    </div>
  );
}
