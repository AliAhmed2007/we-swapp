import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Shield, LayoutDashboard, Users, Flag, FileText, ArrowLeft } from 'lucide-react';
import { requireAdmin } from '@/features/admin/actions';

export const dynamic = 'force-dynamic';

const adminLinks = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/users', label: 'User Management', icon: Users },
  { href: '/admin/listings', label: 'Moderation Queue', icon: Flag },
  { href: '/admin/audit-logs', label: 'Audit Logs', icon: FileText },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await requireAdmin();

  if (!auth.user) {
    redirect('/login?redirectTo=/admin');
  }

  if (!auth.isAdmin) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8 text-center shadow-sm space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 flex items-center justify-center">
            <Shield className="w-7 h-7 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold">Admin Access Required</h1>
          <p className="text-sm text-muted-foreground">
            Your account does not have campus administrator privileges. To enable admin access
            for your demo account, run this SQL in Supabase:
          </p>
          <pre className="text-left text-xs bg-slate-900 text-emerald-300 p-3 rounded-lg overflow-x-auto">
{`UPDATE public.profiles
SET role = 'ADMIN'
WHERE university_email = '${auth.user.email}';`}
          </pre>
          <Link
            href="/browse"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-slate-900 text-white rounded-xl hover:bg-slate-800"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16 bg-slate-50/70">
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-5 gap-6">
          {/* Admin Sidebar */}
          <aside className="lg:col-span-1">
            <div className="bg-card border border-border rounded-xl p-4 shadow-sm space-y-4 sticky top-24">
              <div className="flex items-center gap-2.5 pb-3 border-b border-border">
                <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">Admin Console</p>
                  <p className="text-[11px] text-muted-foreground">Campus Governance</p>
                </div>
              </div>

              <nav className="space-y-1">
                {adminLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Main Admin Content */}
          <main className="lg:col-span-4">{children}</main>
        </div>
      </div>
    </div>
  );
}
