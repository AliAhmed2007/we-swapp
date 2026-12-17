import { Suspense } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { getCategories, getListings } from '@/features/listings/actions';
import { getUser } from '@/features/auth/actions';
import { ListingGrid } from '@/features/listings/components/listing-grid';
import { ListingFilters } from '@/features/listings/components/listing-filters';
import { PageHero } from '@/components/ui/page-hero';
import type { Database } from '@/types/database.types';

export const dynamic = 'force-dynamic';

type ListingType = Database['public']['Enums']['listing_type'];
type ListingCondition = Database['public']['Enums']['listing_condition'];

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    category?: string;
    condition?: string;
    spot?: string;
    search?: string;
  }>;
}) {
  const params = await searchParams;
  const [{ listings }, categories, user] = await Promise.all([
    getListings({
      type: (params.type as ListingType) || undefined,
      category: params.category ? parseInt(params.category, 10) : undefined,
      condition: (params.condition as ListingCondition) || undefined,
      campusSpot: params.spot || undefined,
      search: params.search || undefined,
    }),
    getCategories(),
    getUser(),
  ]);

  return (
    <div>
      <PageHero
        badge="Campus Marketplace"
        title="Browse All Listings"
        description="Discover textbooks, electronics, dorm gear, and free donations shared by fellow students across campus."
        variant="emerald"
        actions={
          <Link
            href="/listings/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#061c17] bg-white rounded-xl hover:bg-emerald-50 transition-colors shadow-lg"
          >
            <Plus className="w-4 h-4" />
            List an Item
          </Link>
        }
      />

      <div className="container mx-auto px-4 py-10">
        <div className="grid lg:grid-cols-4 gap-6">
          <aside className="lg:col-span-1">
            <Suspense fallback={<div className="p-4 rounded-xl border border-border bg-card">Loading filters...</div>}>
              <ListingFilters
                categories={categories}
                basePath="/browse"
                isAuthenticated={Boolean(user)}
              />
            </Suspense>
          </aside>

          <main className="lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {listings.length} {listings.length === 1 ? 'listing' : 'listings'} available
              </span>
            </div>
            <ListingGrid listings={listings} />
          </main>
        </div>
      </div>
    </div>
  );
}
