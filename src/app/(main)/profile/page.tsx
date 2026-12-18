import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Award, Package, Leaf, Banknote, Repeat, Shield, ArrowRight } from 'lucide-react';
import { getMyProfile, getUserImpactAndBadges, getSavedSearches } from '@/features/profile/actions';
import { getListings } from '@/features/listings/actions';
import { ProfileForm } from '@/features/profile/components/profile-form';
import { SavedSearchesList } from '@/features/profile/components/saved-searches-list';
import { formatEgp } from '@/lib/utils';
import { PageHero } from '@/components/ui/page-hero';
import { ImpactInfoButton } from '@/features/sustainability/components/impact-info-button';

export const dynamic = 'force-dynamic';

const BADGE_COLORS = {
  emerald: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  blue: 'bg-blue-50 border-blue-200 text-blue-900',
  amber: 'bg-amber-50 border-amber-200 text-amber-900',
  purple: 'bg-purple-50 border-purple-200 text-purple-900',
};

export default async function ProfilePage() {
  const { profile } = await getMyProfile();

  if (!profile) {
    redirect('/login?redirectTo=/profile');
  }

  const [impact, { searches }, { listings }] = await Promise.all([
    getUserImpactAndBadges(profile.id),
    getSavedSearches(),
    getListings({ userId: profile.id, includeAllStatuses: true }),
  ]);

  const co2Saved = impact.totalCo2Avoided;
  const activeCount = listings.filter((l) => l.status === 'AVAILABLE').length;

  return (
    <div>
      <PageHero
        badge={profile.role === 'ADMIN' ? '🛡️ Campus Administrator' : '🎓 Verified Campus Member'}
        title={profile.full_name}
        description={profile.bio || profile.university_email}
        variant="emerald"
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/listings/mine"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-white/12 hover:bg-white/20 border border-white/25 rounded-xl backdrop-blur-sm transition-colors"
            >
              <Package className="w-4 h-4 text-[#10d08a]" />
              My Listings ({activeCount})
            </Link>
            {profile.role === 'ADMIN' && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-[#061c17] bg-white hover:bg-emerald-50 rounded-xl transition-colors shadow-lg"
              >
                <Shield className="w-4 h-4" />
                Admin Console
              </Link>
            )}
          </div>
        }
      />

      <div className="container mx-auto px-4 py-10">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Personal Impact Stats */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                Your Sustainability Impact
              </h2>
              <ImpactInfoButton />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-emerald-100 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-1">
                <Repeat className="w-4 h-4 text-primary-emerald" />
                Completed Exchanges
              </div>
              <div className="text-3xl font-extrabold text-slate-900">{impact.totalExchanges}</div>
            </div>
            <div className="bg-white border border-emerald-100 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-1">
                <Leaf className="w-4 h-4 text-emerald-600" />
                Waste Diverted
              </div>
              <div className="text-3xl font-extrabold text-slate-900">{impact.totalWasteKg.toFixed(1)} kg</div>
            </div>
            <div className="bg-white border border-emerald-100 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-1">
                <Banknote className="w-4 h-4 text-primary-emerald" />
                Est. Community Savings
              </div>
              <div className="text-3xl font-extrabold text-slate-900">{formatEgp(Math.round(impact.totalMoneySaved))}</div>
            </div>
            <div className="bg-white border border-emerald-100 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-1">
                <Award className="w-4 h-4 text-blue-600" />
                CO₂e Avoided
              </div>
              <div className="text-3xl font-extrabold text-slate-900">{co2Saved} kg</div>
            </div>
            </div>
          </div>

          {/* Reputation Badges */}
          <section className="bg-white border border-emerald-100 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Award className="w-5 h-5 text-primary-emerald" />
                  Reputation Badges
                </h2>
                <p className="text-xs text-muted-foreground">
                  Earned automatically as you swap, donate, and divert campus waste
                </p>
              </div>
              <Link
                href="/impact"
                className="text-xs font-semibold text-primary-emerald hover:underline inline-flex items-center gap-1"
              >
                Campus Hall of Fame
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {impact.badges.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Complete your first campus exchange to unlock your first sustainability badge!
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {impact.badges.map((badge) => (
                  <div
                    key={badge.id}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border ${BADGE_COLORS[badge.tier]}`}
                  >
                    <span className="text-2xl">{badge.emoji}</span>
                    <div>
                      <p className="font-semibold text-sm">{badge.label}</p>
                      <p className="text-xs opacity-80">{badge.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Profile Settings + Saved Searches */}
          <div className="grid lg:grid-cols-5 gap-6">
            <section className="lg:col-span-3 bg-white border border-emerald-100 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-bold">Profile &amp; Contact Settings</h2>
              <ProfileForm profile={profile} />
            </section>

            <section className="lg:col-span-2 bg-white border border-emerald-100 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-bold">Saved Search Alerts</h2>
              <SavedSearchesList initialSearches={searches} />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
