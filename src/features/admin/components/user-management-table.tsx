'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Shield, Ban, CheckCircle2, UserCheck } from 'lucide-react';
import { toggleUserBan, toggleUserRole, toggleUserVerification } from '../actions';
import type { Database } from '@/types/database.types';

type ProfileRow = Database['public']['Tables']['profiles']['Row'];

interface UserManagementTableProps {
  initialUsers: ProfileRow[];
  currentAdminId: string;
}

export function UserManagementTable({
  initialUsers,
  currentAdminId,
}: UserManagementTableProps) {
  const router = useRouter();
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      u.full_name.toLowerCase().includes(q) ||
      u.university_email.toLowerCase().includes(q) ||
      (u.campus_location || '').toLowerCase().includes(q)
    );
  });

  const handleBan = async (user: ProfileRow) => {
    const nextBan = !user.is_banned;
    const reason = nextBan
      ? prompt(`Reason for suspending ${user.full_name}:`, 'Policy violation')
      : 'Suspension lifted';
    if (nextBan && reason === null) return;

    setBusyId(user.id);
    setMessage(null);
    const res = await toggleUserBan(user.id, nextBan, reason || undefined);
    setBusyId(null);

    if (res.success) {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, is_banned: nextBan } : u))
      );
      setMessage(`${user.full_name} has been ${nextBan ? 'suspended' : 'reinstated'}.`);
      router.refresh();
    } else {
      setMessage(res.error || 'Action failed.');
    }
  };

  const handleVerify = async (user: ProfileRow) => {
    setBusyId(user.id);
    const next = !user.is_verified;
    const res = await toggleUserVerification(user.id, next);
    setBusyId(null);
    if (res.success) {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, is_verified: next } : u))
      );
      router.refresh();
    }
  };

  const handleRole = async (user: ProfileRow) => {
    const nextRole = user.role === 'ADMIN' ? 'STUDENT' : 'ADMIN';
    if (!confirm(`Change ${user.full_name}'s role to ${nextRole}?`)) return;
    setBusyId(user.id);
    const res = await toggleUserRole(user.id, nextRole);
    setBusyId(null);
    if (res.success) {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u))
      );
      router.refresh();
    } else {
      setMessage(res.error || 'Could not change role.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, .edu email, or campus spot..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-card focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <span className="text-xs text-muted-foreground">
          Showing {filtered.length} of {users.length} accounts
        </span>
      </div>

      {message && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
          {message}
        </div>
      )}

      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/60 border-b border-border text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Campus Spot</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Governance Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((user) => {
                const isSelf = user.id === currentAdminId;
                const isBusy = busyId === user.id;
                return (
                  <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold flex items-center gap-1.5">
                        {user.full_name}
                        {user.role === 'ADMIN' && (
                          <span className="px-1.5 py-0.5 text-[10px] font-bold bg-slate-900 text-white rounded">
                            ADMIN
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">{user.university_email}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {user.is_banned ? (
                          <span className="px-2 py-0.5 text-xs font-semibold bg-red-100 text-red-700 rounded-full">
                            Suspended
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-xs font-semibold bg-emerald-100 text-emerald-800 rounded-full">
                            Active
                          </span>
                        )}
                        {user.is_verified && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-full">
                            <CheckCircle2 className="w-3 h-3" />
                            Verified
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {user.campus_location || '—'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {user.created_at
                        ? new Date(user.created_at).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleVerify(user)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-muted disabled:opacity-50"
                          title="Toggle verification badge"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          {user.is_verified ? 'Unverify' : 'Verify'}
                        </button>

                        {!isSelf && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleRole(user)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-muted disabled:opacity-50"
                            >
                              <Shield className="w-3.5 h-3.5" />
                              {user.role === 'ADMIN' ? 'Demote' : 'Make Admin'}
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleBan(user)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg disabled:opacity-50 ${
                                user.is_banned
                                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                  : 'bg-red-600 text-white hover:bg-red-700'
                              }`}
                            >
                              <Ban className="w-3.5 h-3.5" />
                              {user.is_banned ? 'Unban' : 'Suspend'}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
