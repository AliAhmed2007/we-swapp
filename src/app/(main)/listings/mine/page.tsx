import { redirect } from 'next/navigation';
import { getUser } from '@/features/auth/actions';
import { getListings } from '@/features/listings/actions';
import { MyListingsManager } from '@/features/listings/components/my-listings-manager';
import { PageHero } from '@/components/ui/page-hero';

export const dynamic = 'force-dynamic';

export default async function MyListingsPage() {
  const user = await getUser();
  if (!user) {
    redirect('/login?redirectTo=/listings/mine');
  }

  const { listings } = await getListings({
    userId: user.id,
    includeAllStatuses: true,
  });

  return (
    <div>
      <PageHero
        badge="📦 Seller Dashboard"
        title="My Listings"
        description="Manage your active items, mark completed exchanges to log campus sustainability impact, or edit details."
        variant="slate"
      />
      <div className="container mx-auto px-4 py-10">
        <div className="max-w-5xl mx-auto">
          <MyListingsManager initialListings={listings} />
        </div>
      </div>
    </div>
  );
}
