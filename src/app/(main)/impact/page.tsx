import {
  getSustainabilityTotals,
  getCategoryBreakdown,
  getTopEcoStudents,
} from '@/features/sustainability/actions';
import { ImpactClient } from './impact-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Campus Impact - We-Swap',
  description: 'Track our collective campus sustainability impact and UN SDG alignment',
};

export default async function ImpactPage() {
  const [totals, categoryData, leaders] = await Promise.all([
    getSustainabilityTotals(),
    getCategoryBreakdown(),
    getTopEcoStudents(5),
  ]);

  return (
    <ImpactClient
      totals={totals}
      categoryData={categoryData}
      leaders={leaders}
    />
  );
}
