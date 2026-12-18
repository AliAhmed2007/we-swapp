import { getImpactSummary } from '@/features/sustainability/actions';
import { ImpactClient } from './impact-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Campus Impact - We-Swap',
  description: 'Prototype campus impact dashboard with demo data, aligned with the UN SDGs and Egypt Vision 2030',
};

export default async function ImpactPage() {
  const { totals, categories, leaders } = await getImpactSummary();

  return (
    <ImpactClient
      totals={totals}
      categoryData={categories}
      leaders={leaders.slice(0, 5)}
    />
  );
}
