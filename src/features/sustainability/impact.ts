export interface ImpactLog {
  sellerId: string | null;
  sellerName: string;
  categoryName: string;
  categorySlug: string | null;
  wasteKg: number;
  /** EGP */
  moneySaved: number;
}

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

export interface ImpactSummary {
  totals: SustainabilityTotals;
  categories: CategoryImpact[];
  leaders: EcoLeader[];
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Team planning estimates: electronics per device, everything else per kg. */
export function estimateCo2Kg(categorySlug: string | null | undefined, weightKg: number): number {
  const slug = (categorySlug || '').toLowerCase();
  if (slug.includes('electronic')) return 30;
  if (slug.includes('textbook') || slug.includes('study') || slug.includes('school')) {
    return weightKg * 1.8;
  }
  return weightKg * 2.0;
}

/**
 * The only place impact figures are added up. Totals are summed from the
 * rounded category rows, so the cards always equal the table as displayed.
 */
export function summarizeImpact(logs: ImpactLog[]): ImpactSummary {
  const categories = new Map<string, CategoryImpact>();
  const leaders = new Map<string, EcoLeader>();

  for (const log of logs) {
    const category = categories.get(log.categoryName) ?? {
      categoryName: log.categoryName,
      wasteKg: 0,
      moneySaved: 0,
      co2AvoidedKg: 0,
      transactionCount: 0,
    };
    category.wasteKg += log.wasteKg;
    category.moneySaved += log.moneySaved;
    category.co2AvoidedKg += estimateCo2Kg(log.categorySlug, log.wasteKg);
    category.transactionCount += 1;
    categories.set(log.categoryName, category);

    if (!log.sellerId) continue;
    const leader = leaders.get(log.sellerId) ?? {
      sellerId: log.sellerId,
      fullName: log.sellerName,
      exchangesCount: 0,
      wasteDivertedKg: 0,
      moneySaved: 0,
    };
    leader.exchangesCount += 1;
    leader.wasteDivertedKg += log.wasteKg;
    leader.moneySaved += log.moneySaved;
    leaders.set(log.sellerId, leader);
  }

  const rows = [...categories.values()]
    .map((c) => ({
      ...c,
      wasteKg: round1(c.wasteKg),
      co2AvoidedKg: round1(c.co2AvoidedKg),
      moneySaved: Math.round(c.moneySaved),
    }))
    .sort((a, b) => b.wasteKg - a.wasteKg);
  const sum = (pick: (c: CategoryImpact) => number) => rows.reduce((t, c) => t + pick(c), 0);

  return {
    totals: {
      totalWasteDiverted: round1(sum((c) => c.wasteKg)),
      totalCo2Avoided: round1(sum((c) => c.co2AvoidedKg)),
      totalMoneySaved: sum((c) => c.moneySaved),
      totalTransactions: logs.length,
    },
    categories: rows,
    leaders: [...leaders.values()].sort(
      (a, b) => b.wasteDivertedKg - a.wasteDivertedKg || b.exchangesCount - a.exchangesCount
    ),
  };
}
