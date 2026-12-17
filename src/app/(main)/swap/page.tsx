import { Suspense } from 'react';
import Link from 'next/link';
import { Repeat } from 'lucide-react';
import { getCategories, getListings } from '@/features/listings/actions';
import { getUser } from '@/features/auth/actions';
import { ListingGrid } from '@/features/listings/components/listing-grid';
import { ListingFilters } from '@/features/listings/components/listing-filters';
import { PageHero } from '@/components/ui/page-hero';
import type { Database } from '@/types/database.types';

export const dynamic = 'force-dynamic';

type ListingCondition = Database['public']['Enums']['listing_condition'];

export default async function SwapPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    condition?: string;
    spot?: string;
    search?: string;
    swapSearch?: string;
  }>;
}) {
  const params = await searchParams;
  const [{ listings }, categories, user] = await Promise.all([
    getListings({
      type: 'SWAP',
      category: params.category ? parseInt(params.category, 10) : undefined,
      condition: (params.condition as ListingCondition) || undefined,
      campusSpot: params.spot || undefined,
      search: params.search || undefined,
      swapSearch: params.swapSearch || undefined,
    }),
    getCategories(),
    getUser(),
  ]);

  return (
    <div>
      <PageHero
        badge="🔁 Direct Student-to-Student Trades"
        title="Campus Swap Hub"
        description="Trade textbooks, calculators, and dorm essentials directly with classmates — zero money needed."
        variant="swap"
        actions={
          <Link
            href="/listings/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#071a2b] bg-white rounded-xl hover:bg-sky-50 transition-colors shadow-lg"
          >
            <Repeat className="w-4 h-4" />
            Post a Swap
          </Link>
        }
      >
        <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 backdrop-blur-md text-xs sm:text-sm text-sky-50">
          💡 <strong>Pro Tip:</strong> Use the <em>Reverse Swap Filter</em> in the sidebar to search by what other students want in return.
        </div>
      </PageHero>

      <div className="container mx-auto px-4 py-10">
        <div className="grid lg:grid-cols-4 gap-6">
          <aside className="lg:col-span-1">
            <Suspense fallback={<div className="p-4 rounded-xl border border-border bg-card">Loading filters...</div>}>
              <ListingFilters
                categories={categories}
                basePath="/swap"
                hideTypeFilter
                showReverseSwapFilter
                isAuthenticated={Boolean(user)}
              />
            </Suspense>
          </aside>

          <main className="lg:col-span-3">
            <div className="mb-4 text-sm font-medium text-muted-foreground">
              {listings.length} swap {listings.length === 1 ? 'opportunity' : 'opportunities'}
            </div>
            <ListingGrid
              listings={listings}
              emptyMessage="No swap listings match your filters right now"
            />
          </main>
        </div>
      </div>
    </div>
  );
}
