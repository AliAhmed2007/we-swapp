import { getSustainabilityTotals } from '@/features/sustainability/actions';
import { getListings } from '@/features/listings/actions';
import { getUser } from '@/features/auth/actions';
import { HomeClient } from '@/components/home/home-client';
import { Footer } from '@/components/layout/footer';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [totals, { listings }, user] = await Promise.all([
    getSustainabilityTotals(),
    getListings({ limit: 4 }),
    getUser(),
  ]);

  return (
    <>
      <HomeClient
        totals={totals}
        recentListings={listings}
        isAuthenticated={Boolean(user)}
      />
      <Footer />
    </>
  );
}
