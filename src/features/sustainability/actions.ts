'use server';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseReachable } from '@/lib/supabase/health';
import { DEMO_IMPACT_LOGS } from '@/lib/demo-data';
import { summarizeImpact, type ImpactLog, type ImpactSummary } from './impact';

async function getImpactLogs(): Promise<ImpactLog[]> {
  try {
    if (!(await isSupabaseReachable())) {
      return DEMO_IMPACT_LOGS;
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from('transaction_impact_logs')
      .select(`
        seller_id,
        waste_diverted_kg,
        money_saved_estimated,
        categories (
          name,
          slug
        ),
        profiles!transaction_impact_logs_seller_id_fkey (
          full_name
        )
      `);

    if (error || !data) {
      return DEMO_IMPACT_LOGS;
    }

    return data.map((row) => {
      const category = row.categories as { name?: string; slug?: string } | null;
      const seller = row.profiles as { full_name?: string } | null;
      return {
        sellerId: row.seller_id,
        sellerName: seller?.full_name || 'Campus Student',
        categoryName: category?.name || 'Other',
        categorySlug: category?.slug ?? null,
        wasteKg: Number(row.waste_diverted_kg || 0),
        moneySaved: Number(row.money_saved_estimated || 0),
      };
    });
  } catch {
    return DEMO_IMPACT_LOGS;
  }
}

/** Used by both the homepage and /impact so they can never disagree. */
export async function getImpactSummary(): Promise<ImpactSummary> {
  return summarizeImpact(await getImpactLogs());
}
