'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Download, Printer, Trophy, Cloud, Recycle, Banknote, Repeat } from 'lucide-react';
import { MetricCard } from '@/features/sustainability/components/metric-card';
import { CategoryBreakdown } from '@/features/sustainability/components/category-breakdown';
import { SDGBadgeGroup } from '@/features/sustainability/components/sdg-badge-group';
import { PageHero } from '@/components/ui/page-hero';
import { DemoNotice } from '@/components/ui/demo-notice';
import { ImpactInfoButton } from '@/features/sustainability/components/impact-info-button';
import { formatEgp } from '@/lib/utils';
import { staggerContainerVariants, fadeInUpVariants } from '@/lib/animations';
import type {
  SustainabilityTotals,
  CategoryImpact,
  EcoLeader,
} from '@/features/sustainability/impact';

interface ImpactClientProps {
  totals: SustainabilityTotals;
  categoryData: CategoryImpact[];
  leaders: EcoLeader[];
}

export function ImpactClient({ totals, categoryData, leaders }: ImpactClientProps) {
  const handleExportCsv = () => {
    const headers = [
      'Category',
      'Completed Exchanges',
      'Waste Diverted (kg)',
      'CO2e Avoided (kg)',
      'Student Money Saved (EGP)',
    ];
    const rows = categoryData.map((c) => [
      `"${c.categoryName.replace(/"/g, '""')}"`,
      c.transactionCount,
      c.wasteKg.toFixed(2),
      c.co2AvoidedKg.toFixed(2),
      c.moneySaved.toFixed(2),
    ]);
    rows.push([
      '"TOTAL"',
      totals.totalTransactions,
      totals.totalWasteDiverted.toFixed(2),
      totals.totalCo2Avoided.toFixed(2),
      totals.totalMoneySaved.toFixed(2),
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `we-swap-campus-sdg-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#f4f8f6]">
      <PageHero
        badge="🌱 Prototype • UN SDG 4, 10, 12 & 13"
        title="Campus Sustainability Impact"
        description="See how reusing course items could cut waste, avoid carbon and save students money. This prototype runs on demo data."
        variant="impact"
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-white/12 hover:bg-white/20 border border-white/25 rounded-xl backdrop-blur-sm transition-colors"
            >
              <Download className="w-4 h-4 text-[#10d08a]" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-[#051b14] bg-white hover:bg-emerald-50 rounded-xl transition-colors shadow-lg"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
            Demo Campus Metrics
          </h2>
          <ImpactInfoButton />
        </div>

        <DemoNotice className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-amber-900" />

        {/* 4 Metric Cards */}
        <motion.div
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          variants={staggerContainerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={fadeInUpVariants}>
            <MetricCard
              title="Waste Diverted"
              value={totals.totalWasteDiverted.toFixed(1)}
              unit="kg"
              description="Solid waste kept out of landfills"
              icon={<Recycle className="h-6 w-6" />}
            />
          </motion.div>

          <motion.div variants={fadeInUpVariants}>
            <MetricCard
              title="CO₂e Avoided"
              value={totals.totalCo2Avoided.toFixed(1)}
              unit="kg"
              description="Upstream manufacturing emissions saved"
              icon={<Cloud className="h-6 w-6" />}
            />
          </motion.div>

          <motion.div variants={fadeInUpVariants}>
            <MetricCard
              title="Money Saved"
              value={totals.totalMoneySaved.toLocaleString('en-US')}
              unit="EGP"
              description="Retained in the student community"
              icon={<Banknote className="h-6 w-6" />}
            />
          </motion.div>

          <motion.div variants={fadeInUpVariants}>
            <MetricCard
              title="Exchanges Completed"
              value={totals.totalTransactions}
              unit="items"
              description="Successfully recirculated on campus"
              icon={<Repeat className="h-6 w-6" />}
            />
          </motion.div>
        </motion.div>

        {totals.totalTransactions === 0 && (
          <div className="rounded-2xl border border-emerald-200/70 bg-gradient-to-r from-white via-emerald-50/50 to-white p-8 text-center shadow-sm">
            <h3 className="text-lg font-bold text-foreground mb-2">
              Ready to Record Campus Impact
            </h3>
            <p className="text-sm text-muted-foreground mb-5 max-w-lg mx-auto">
              Whenever a student marks a listing as <strong>Completed</strong>, our PostgreSQL
              sustainability trigger automatically logs waste diverted, CO₂e avoided, and student
              savings here.
            </p>
            <Link
              href="/browse"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-mint to-primary-emerald text-white px-5 py-2.5 text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm"
            >
              Browse Campus Listings
            </Link>
          </div>
        )}

        {/* Category Breakdown & UN SDG Alignment */}
        <div className="grid gap-6 lg:grid-cols-2">
          {categoryData.length > 0 ? (
            <CategoryBreakdown categories={categoryData} />
          ) : (
            <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm flex flex-col justify-center">
              <h3 className="text-lg font-bold mb-2">Impact by Category</h3>
              <p className="text-sm text-muted-foreground">
                Category diversion charts will populate automatically after the first completed
                campus exchange.
              </p>
            </div>
          )}
          <SDGBadgeGroup />
        </div>

        {/* Campus Hall of Fame Leaderboard */}
        <section className="relative overflow-hidden rounded-2xl border border-emerald-200/70 bg-white p-6 shadow-sm">
          <div
            className="pointer-events-none absolute -right-16 -top-16 w-48 h-48 rounded-full blur-3xl opacity-20"
            style={{ background: 'radial-gradient(circle, #f59e0b 0%, transparent 70%)' }}
          />
          <div className="relative z-10 flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Campus Sustainability Hall of Fame</h3>
              <p className="text-xs text-muted-foreground">
                Top student contributors by waste diverted through swaps, donations, and resale
              </p>
            </div>
          </div>

          {leaders.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">
              Be the first student on the leaderboard by completing an exchange!
            </p>
          ) : (
            <div className="divide-y divide-border">
              {leaders.map((leader, idx) => (
                <div
                  key={leader.sellerId}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                        idx === 0
                          ? 'bg-amber-100 text-amber-800'
                          : idx === 1
                          ? 'bg-slate-200 text-slate-700'
                          : idx === 2
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{leader.fullName}</p>
                      <p className="text-xs text-muted-foreground">
                        {leader.exchangesCount}{' '}
                        {leader.exchangesCount === 1 ? 'exchange' : 'exchanges'} completed
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-primary-emerald">
                      {leader.wasteDivertedKg.toFixed(1)} kg diverted
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatEgp(Math.round(leader.moneySaved))} saved
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Methodology */}
        <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-white to-emerald-50/40 p-6 shadow-sm">
          <h3 className="text-lg font-bold text-foreground mb-4">
            Impact Calculation Methodology
          </h3>
          <div className="grid gap-4 sm:grid-cols-3 text-sm text-muted-foreground">
            <div className="p-4 rounded-xl bg-white/80 border border-emerald-100">
              <h4 className="font-semibold text-emerald-800 mb-1">Solid Waste Diverted</h4>
              <p>
                Calculated using category-specific baseline unit weights whenever a listing is
                marked as Completed.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/80 border border-emerald-100">
              <h4 className="font-semibold text-emerald-800 mb-1">Avoided CO₂e Emissions</h4>
              <p>
                Electronics avoid ~30 kg CO₂e per device; textbooks avoid ~1.8 kg CO₂e/kg; general
                goods avoid ~2.0 kg CO₂e/kg.
              </p>
              <p className="mt-2 text-xs">Source: team planning estimates.</p>
            </div>
            <div className="p-4 rounded-xl bg-white/80 border border-emerald-100">
              <h4 className="font-semibold text-emerald-800 mb-1">Student Savings</h4>
              <p>
                Donations preserve full retail value, swaps preserve 1.5× mutual trade value, and
                resale saves the discount below retail.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
