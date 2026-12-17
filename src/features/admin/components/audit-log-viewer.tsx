'use client';

import { FileText } from 'lucide-react';

interface AuditLogRow {
  id: string;
  action: string;
  target_entity_type: string;
  target_entity_id: string;
  reason_note: string | null;
  created_at: string;
  admin: {
    full_name: string;
    university_email: string;
  } | null;
}

const ACTION_COLORS: Record<string, string> = {
  BAN_USER: 'bg-red-100 text-red-800',
  UNBAN_USER: 'bg-emerald-100 text-emerald-800',
  PROMOTE_ADMIN: 'bg-purple-100 text-purple-800',
  DEMOTE_ADMIN: 'bg-amber-100 text-amber-800',
  VERIFY_USER: 'bg-blue-100 text-blue-800',
  REMOVE_LISTING: 'bg-red-100 text-red-800',
  RESTORE_LISTING: 'bg-emerald-100 text-emerald-800',
  DISMISS_REPORT: 'bg-slate-200 text-slate-800',
  RESOLVE_REPORT: 'bg-emerald-100 text-emerald-800',
};

export function AuditLogViewer({ logs }: { logs: AuditLogRow[] }) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-14 bg-card border border-border rounded-xl">
        <FileText className="w-10 h-10 mx-auto mb-3 text-muted-foreground/40" />
        <p className="font-semibold">No audit entries yet</p>
        <p className="text-sm text-muted-foreground">
          Administrative actions (bans, delistings, report resolutions) are recorded here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/60 border-b border-border text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">Reason / Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-muted/30">
                <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                  {new Date(log.created_at).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-xs">
                  <div className="font-medium">{log.admin?.full_name || 'Admin'}</div>
                  <div className="text-muted-foreground">{log.admin?.university_email}</div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                      ACTION_COLORS[log.action] || 'bg-muted text-foreground'
                    }`}
                  >
                    {log.action}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs font-mono text-muted-foreground">
                  {log.target_entity_type}: {log.target_entity_id.slice(0, 8)}...
                </td>
                <td className="px-4 py-3 text-xs text-foreground">
                  {log.reason_note || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
