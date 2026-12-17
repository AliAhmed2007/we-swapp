import { getAuditLogs } from '@/features/admin/actions';
import { AuditLogViewer } from '@/features/admin/components/audit-log-viewer';

export const dynamic = 'force-dynamic';

export default async function AdminAuditLogsPage() {
  const { logs } = await getAuditLogs();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">System Audit Logs</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Immutable chronological record of all administrative and moderation actions
        </p>
      </div>

      <AuditLogViewer logs={logs} />
    </div>
  );
}
