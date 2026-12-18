import { Suspense } from 'react';
import Link from 'next/link';
import { getCategories, getListings } from '@/features/listings/actions';
import { getUser } from '@/features/auth/actions';
import { ListingGrid } from '@/features/listings/components/listing-grid';
import { ListingFilters } from '@/features/listings/components/listing-filters';
import { PageHero } from '@/components/ui/page-hero';
import type { Database } from '@/types/database.types';

export const dynamic = 'force-dynamic';

type ListingCondition = Database['public']['Enums']['listing_condition'];

export default async function BuyFreePage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    condition?: string;
    spot?: string;
    search?: string;
    priceMax?: string;
  }>;
}) {
  const params = await searchParams;
  const priceMax =
    params.priceMax !== undefined && params.priceMax !== ''
      ? parseFloat(params.priceMax)
      : undefined;

  const [{ listings }, categories, user] = await Promise.all([
    getListings({
      types: ['SELL', 'DONATE'],
      category: params.category ? parseInt(params.category, 10) : undefined,
      condition: (params.condition as ListingCondition) || undefined,
      campusSpot: params.spot || undefined,
      search: params.search || undefined,
      priceMax: priceMax !== undefined && Number.isFinite(priceMax) ? priceMax : undefined,
    }),
    getCategories(),
    getUser(),
  ]);

  const freeItems = listings.filter((l) => l.listing_type === 'DONATE');
  const forSaleItems = listings.filter((l) => l.listing_type === 'SELL');
  const activeChip = params.priceMax ?? 'all';

  return (
    <div>
      <PageHero
        badge="🎁 Zero-Fee Campus Deals & Donations"
        title="Buy & Free Hub"
        description="Claim free donations from graduating seniors or purchase affordable essentials directly from peers."
        variant="buy"
      >
        {/* Affordability Quick Chips inside the sculpted banner */}
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/buy-free"
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeChip === 'all'
                ? 'bg-white text-[#062018] shadow-md'
                : 'bg-white/12 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm'
            }`}
          >
            All Items
          </Link>
          <Link
            href="/buy-free?priceMax=0"
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeChip === '0'
                ? 'bg-[#10d08a] text-[#062018] shadow-md'
                : 'bg-white/12 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm'
            }`}
          >
            🎁 Free Only
          </Link>
          <Link
            href="/buy-free?priceMax=200"
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeChip === '200'
                ? 'bg-white text-[#062018] shadow-md'
                : 'bg-white/12 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm'
            }`}
          >
            Under 200 EGP
          </Link>
          <Link
            href="/buy-free?priceMax=500"
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeChip === '500'
                ? 'bg-white text-[#062018] shadow-md'
                : 'bg-white/12 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm'
            }`}
          >
            Under 500 EGP
          </Link>
        </div>
      </PageHero>

      <div className="container mx-auto px-4 py-10">
        <div className="grid lg:grid-cols-4 gap-6">
          <aside className="lg:col-span-1">
            <Suspense fallback={<div className="p-4 rounded-xl border border-border bg-card">Loading filters...</div>}>
              <ListingFilters
                categories={categories}
                basePath="/buy-free"
                hideTypeFilter
                showPriceRange
                isAuthenticated={Boolean(user)}
              />
            </Suspense>
          </aside>

          <main className="lg:col-span-3 space-y-10">
            {freeItems.length > 0 && (
              <section>
                <div className="flex items-center gap-2.5 mb-5">
                  <h2 className="text-2xl font-bold">Free Donations</h2>
                  <span className="px-2.5 py-0.5 bg-emerald-600 text-white text-xs font-semibold rounded-full">
                    {freeItems.length}
                  </span>
                </div>
                <ListingGrid listings={freeItems} />
              </section>
            )}

            {forSaleItems.length > 0 && (
              <section>
                <div className="flex items-center gap-2.5 mb-5">
                  <h2 className="text-2xl font-bold">For Sale</h2>
                  <span className="px-2.5 py-0.5 bg-slate-900 text-white text-xs font-semibold rounded-full">
                    {forSaleItems.length}
                  </span>
                </div>
                <ListingGrid listings={forSaleItems} />
              </section>
            )}

            {listings.length === 0 && (
              <div className="text-center py-16 bg-card border border-emerald-100 rounded-2xl shadow-sm">
                <p className="text-muted-foreground mb-4">No items match your current filters.</p>
                <Link
                  href="/buy-free"
                  className="inline-block px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-mint to-primary-emerald rounded-xl"
                >
                  Clear Filters
                </Link>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
