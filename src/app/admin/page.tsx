import Link from 'next/link';
import { Users, Package, Flag, CheckCircle2, FileText, ArrowRight } from 'lucide-react';
import { getAdminOverviewStats } from '@/features/admin/actions';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const stats = await getAdminOverviewStats();

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Campus Governance Overview</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Monitor student accounts, review flagged listings, and audit moderation activity
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-medium">Registered Students</span>
            <Users className="w-4 h-4 text-primary-emerald" />
          </div>
          <div className="text-3xl font-bold">{stats.totalUsers}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {stats.bannedUsers} suspended
          </p>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-medium">Active Listings</span>
            <Package className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-bold">{stats.activeListings}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {stats.completedExchanges} completed exchanges
          </p>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground mb-2">
            <span className="text-xs font-medium">Pending Reports</span>
            <Flag className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-3xl font-bold text-red-600">{stats.pendingReports}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {stats.totalAuditLogs} audit log entries recorded
          </p>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <Link
          href="/admin/users"
          className="bg-card border border-border rounded-xl p-5 hover:border-primary/50 hover:shadow-md transition-all flex flex-col justify-between gap-4"
        >
          <div>
            <Users className="w-6 h-6 text-primary-emerald mb-2" />
            <h2 className="font-semibold">User Management</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Search student roster, verify accounts, manage roles, or suspend bad actors.
            </p>
          </div>
          <span className="text-xs font-semibold text-primary-emerald inline-flex items-center gap-1">
            Manage Users <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>

        <Link
          href="/admin/listings"
          className="bg-card border border-border rounded-xl p-5 hover:border-primary/50 hover:shadow-md transition-all flex flex-col justify-between gap-4"
        >
          <div>
            <Flag className="w-6 h-6 text-red-600 mb-2" />
            <h2 className="font-semibold">Moderation Queue</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Review student reports side-by-side and approve or force-delist items.
            </p>
          </div>
          <span className="text-xs font-semibold text-primary-emerald inline-flex items-center gap-1">
            Review Reports <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>

        <Link
          href="/admin/audit-logs"
          className="bg-card border border-border rounded-xl p-5 hover:border-primary/50 hover:shadow-md transition-all flex flex-col justify-between gap-4"
        >
          <div>
            <FileText className="w-6 h-6 text-blue-600 mb-2" />
            <h2 className="font-semibold">Audit Trail</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Inspect the chronological immutable record of all administrative actions.
            </p>
          </div>
          <span className="text-xs font-semibold text-primary-emerald inline-flex items-center gap-1">
            View Audit Logs <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>
      </div>

      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0" />
          <p className="text-sm text-emerald-900">
            Need semester sustainability metrics for university leadership? Export CSV or PDF directly from the Impact Dashboard.
          </p>
        </div>
        <Link
          href="/impact"
          className="px-4 py-2 text-xs font-semibold bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 flex-shrink-0"
        >
          Open Impact Report
        </Link>
      </div>
    </div>
  );
}
