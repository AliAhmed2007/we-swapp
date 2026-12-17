'use server';

import { createClient } from '@/lib/supabase/server';
import { isSupabaseReachable } from '@/lib/supabase/health';
import {
  DEMO_SUSTAINABILITY_TOTALS,
  DEMO_CATEGORY_BREAKDOWN,
  DEMO_ECO_LEADERS,
} from '@/lib/demo-data';

export interface SustainabilityTotals {
  totalWasteDiverted: number;
  totalMoneySaved: number;
  totalTransactions: number;
  totalCo2Avoided: number;
}

export interface CategoryImpact {
  categoryName: string;
  wasteKg: number;
  moneySaved: number;
  co2AvoidedKg: number;
  transactionCount: number;
}

export interface EcoLeader {
  sellerId: string;
  fullName: string;
  exchangesCount: number;
  wasteDivertedKg: number;
  moneySaved: number;
}

function estimateCo2Kg(categorySlug: string | null | undefined, weightKg: number): number {
  const slug = (categorySlug || '').toLowerCase();
  if (slug.includes('electronic')) {
    return 30;
  }
  if (slug.includes('textbook') || slug.includes('study') || slug.includes('school')) {
    return Math.round(weightKg * 1.8 * 10) / 10;
  }
  return Math.round(weightKg * 2.0 * 10) / 10;
}

export async function getSustainabilityTotals(): Promise<SustainabilityTotals> {
  try {
    if (!(await isSupabaseReachable())) {
      return DEMO_SUSTAINABILITY_TOTALS;
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from('transaction_impact_logs')
      .select(`
        waste_diverted_kg,
        money_saved_estimated,
        categories (
          slug
        )
      `);

    if (error || !data) {
      return DEMO_SUSTAINABILITY_TOTALS;
    }

    let totalWasteDiverted = 0;
    let totalMoneySaved = 0;
    let totalCo2Avoided = 0;

    for (const log of data) {
      const waste = Number(log.waste_diverted_kg || 0);
      const saved = Number(log.money_saved_estimated || 0);
      const slug = (log.categories as { slug?: string } | null)?.slug;
      totalWasteDiverted += waste;
      totalMoneySaved += saved;
      totalCo2Avoided += estimateCo2Kg(slug, waste);
    }

    return {
      totalWasteDiverted: Math.round(totalWasteDiverted * 10) / 10,
      totalMoneySaved: Math.round(totalMoneySaved * 100) / 100,
      totalTransactions: data.length,
      totalCo2Avoided: Math.round(totalCo2Avoided * 10) / 10,
    };
  } catch {
    return DEMO_SUSTAINABILITY_TOTALS;
  }
}

export async function getCategoryBreakdown(): Promise<CategoryImpact[]> {
  try {
    if (!(await isSupabaseReachable())) {
      return DEMO_CATEGORY_BREAKDOWN;
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from('transaction_impact_logs')
      .select(`
        waste_diverted_kg,
        money_saved_estimated,
        category_id,
        categories (
          name,
          slug
        )
      `);

    if (error || !data) {
      return DEMO_CATEGORY_BREAKDOWN;
    }

    const categoryMap = new Map<string, CategoryImpact>();

    for (const log of data) {
      const cat = log.categories as { name?: string; slug?: string } | null;
      const categoryName = cat?.name || 'Other';
      const waste = Number(log.waste_diverted_kg || 0);
      const saved = Number(log.money_saved_estimated || 0);
      const co2 = estimateCo2Kg(cat?.slug, waste);

      if (!categoryMap.has(categoryName)) {
        categoryMap.set(categoryName, {
          categoryName,
          wasteKg: 0,
          moneySaved: 0,
          co2AvoidedKg: 0,
          transactionCount: 0,
        });
      }

      const entry = categoryMap.get(categoryName)!;
      entry.wasteKg += waste;
      entry.moneySaved += saved;
      entry.co2AvoidedKg += co2;
      entry.transactionCount += 1;
    }

    return Array.from(categoryMap.values()).sort((a, b) => b.wasteKg - a.wasteKg);
  } catch {
    return DEMO_CATEGORY_BREAKDOWN;
  }
}

export async function getTopEcoStudents(limit = 5): Promise<EcoLeader[]> {
  try {
    if (!(await isSupabaseReachable())) {
      return DEMO_ECO_LEADERS.slice(0, limit);
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from('transaction_impact_logs')
      .select(`
        seller_id,
        waste_diverted_kg,
        money_saved_estimated,
        profiles!transaction_impact_logs_seller_id_fkey (
          full_name
        )
      `);

    if (error || !data) {
      return DEMO_ECO_LEADERS.slice(0, limit);
    }

    const map = new Map<string, EcoLeader>();

    for (const row of data) {
      if (!row.seller_id) continue;
      const prof = row.profiles as { full_name?: string } | null;
      if (!map.has(row.seller_id)) {
        map.set(row.seller_id, {
          sellerId: row.seller_id,
          fullName: prof?.full_name || 'Campus Student',
          exchangesCount: 0,
          wasteDivertedKg: 0,
          moneySaved: 0,
        });
      }
      const leader = map.get(row.seller_id)!;
      leader.exchangesCount += 1;
      leader.wasteDivertedKg += Number(row.waste_diverted_kg || 0);
      leader.moneySaved += Number(row.money_saved_estimated || 0);
    }

    return Array.from(map.values())
      .sort((a, b) => b.wasteDivertedKg - a.wasteDivertedKg || b.exchangesCount - a.exchangesCount)
      .slice(0, limit);
  } catch {
    return DEMO_ECO_LEADERS.slice(0, limit);
  }
}
