'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Recycle,
  Repeat,
  Heart,
  Banknote,
  Sparkles,
  MapPin,
  ShieldCheck,
  Leaf,
  Cloud,
  Gift,
  TrendingUp,
} from 'lucide-react';
import { ROUTES } from '@/lib/constants';
import { fadeInUpVariants, staggerContainerVariants, buttonTapProps } from '@/lib/animations';
import { ListingCard, type ListingWithRelations } from '@/features/listings/components/listing-card';
import { DemoNotice } from '@/components/ui/demo-notice';
import { formatEgp } from '@/lib/utils';
import { NetworkBackground } from '@/components/ui/network-background';
import type { SustainabilityTotals } from '@/features/sustainability/impact';

interface HomeClientProps {
  totals: SustainabilityTotals;
  recentListings: ListingWithRelations[];
  isAuthenticated: boolean;
}

export function HomeClient({ totals, recentListings, isAuthenticated }: HomeClientProps) {
  return (
    <div className="min-h-screen bg-[#f4f8f6]">
      {/* ====================================================================
          HERO SECTION (Full Viewport Height: Split Blended Visual + Bottom Full-Width Bar)
         ==================================================================== */}
      <section className="relative overflow-hidden min-h-screen pt-16 flex flex-col justify-between bg-[#064e3b]">
        {/* MAIN VISUAL CANVAS */}
        <div className="relative flex-1 flex items-center">
          {/* LEFT SIDE: Editorial Campus Exchange Photo */}
          <div className="absolute inset-0 lg:right-[36%] z-0">
            <Image
              src="/hero-campus-exchange.jpg"
              alt="University students exchanging a textbook and headphones on a sunlit green campus"
              fill
              priority
              quality={95}
              className="object-cover object-[32%_center] scale-[1.02]"
              sizes="(max-width: 1024px) 100vw, 66vw"
            />

            {/* Top edge blend with dark forest navbar */}
            <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#061c17]/45 to-transparent" />

            {/* Seamless horizontal blend into emerald right shape (desktop) */}
            <div
              className="hidden lg:block absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(6,78,59,0.05) 0%, rgba(6,78,59,0.02) 44%, rgba(6,78,59,0.58) 74%, rgba(6,78,59,0.96) 91%, #064e3b 100%)',
              }}
            />

            {/* Mobile/tablet vertical blend */}
            <div
              className="lg:hidden absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(6,78,59,0.12) 0%, rgba(6,78,59,0.48) 44%, rgba(6,78,59,0.95) 75%, #064e3b 100%)',
              }}
            />
          </div>

          {/* RIGHT SIDE: Sculptural Emerald Shape + Animated Interconnected Network */}
          <div className="hidden lg:block absolute inset-y-0 right-0 w-[58%] z-10 pointer-events-none overflow-hidden">
            {/* Organic curved SVG boundary */}
            <svg
              viewBox="0 0 840 900"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="emeraldHeroGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#063d30" stopOpacity="0.97" />
                  <stop offset="45%" stopColor="#047857" stopOpacity="0.98" />
                  <stop offset="100%" stopColor="#009f6b" stopOpacity="1" />
                </linearGradient>
                <radialGradient id="mintGlow" cx="85%" cy="18%" r="55%">
                  <stop offset="0%" stopColor="#10d08a" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#10d08a" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="bottomMintGlow" cx="30%" cy="92%" r="48%">
                  <stop offset="0%" stopColor="#34d399" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#064e3b" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft outer feathered curve */}
              <path
                d="M 140,0 C 40,210 190,430 80,670 C 35,770 70,850 115,900 L 840,900 L 840,0 Z"
                fill="#063d30"
                fillOpacity="0.42"
              />
              {/* Main emerald sculptural shape */}
              <path
                d="M 185,0 C 90,220 225,435 120,685 C 80,785 110,855 155,900 L 840,900 L 840,0 Z"
                fill="url(#emeraldHeroGrad)"
              />
              <path
                d="M 185,0 C 90,220 225,435 120,685 C 80,785 110,855 155,900 L 840,900 L 840,0 Z"
                fill="url(#mintGlow)"
              />
              <path
                d="M 185,0 C 90,220 225,435 120,685 C 80,785 110,855 155,900 L 840,900 L 840,0 Z"
                fill="url(#bottomMintGlow)"
              />
              {/* Glowing mint separator stroke */}
              <path
                d="M 185,0 C 90,220 225,435 120,685 C 80,785 110,855 155,900"
                fill="none"
                stroke="#10d08a"
                strokeOpacity="0.55"
                strokeWidth="2.5"
              />
            </svg>

            {/* Animated Interconnected Network Background inside the emerald shape */}
            <div className="absolute inset-y-0 left-[22%] right-0">
              <NetworkBackground className="absolute inset-0" opacity={0.5} />
            </div>

            {/* Subtle floating geometric shapes for depth */}
            <motion.div
              animate={{ y: [-8, 10, -8], x: [0, 6, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-16 right-12 w-24 h-24 rounded-3xl rotate-12 border border-[#10d08a]/25 bg-white/5 backdrop-blur-xs"
            />
            <motion.div
              animate={{ y: [10, -10, 10] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute bottom-14 right-24 w-16 h-16 rounded-2xl -rotate-12 border border-emerald-200/20 bg-[#10d08a]/10"
            />
          </div>

          {/* FOREGROUND HERO CONTENT */}
          <div className="relative z-20 container mx-auto px-4 lg:px-8 py-12 lg:py-16">
            <div className="grid lg:grid-cols-12 gap-8 items-center w-full">
              {/* Left side: Floating glass card anchored cleanly at lower-left */}
              <div className="lg:col-span-5 flex flex-col justify-end min-h-[220px] lg:min-h-[460px]">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.55 }}
                  className="hidden sm:inline-flex items-center gap-3 self-start px-4 py-3 rounded-2xl bg-[#061c17]/80 backdrop-blur-xl border border-emerald-400/25 shadow-2xl"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#10d08a] to-[#009f6b] text-[#061c17] shadow-sm">
                    <Repeat className="w-5 h-5" />
                  </span>
                  <div className="text-left">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#10d08a]">
                      <span className="h-2 w-2 rounded-full bg-[#10d08a] animate-pulse" />
                      Campus Circular Exchange
                    </div>
                    <p className="text-sm font-semibold text-white">
                      Textbooks, Lab Coats &amp; Calculators
                    </p>
                  </div>
                </motion.div>
              </div>

              {/* Right side: Text shifted cleanly inside the emerald shape (never touches separator!) */}
              <motion.div
                className="lg:col-span-7 lg:pl-36 xl:pl-40 2xl:pl-46 space-y-6 text-left"
                initial="hidden"
                animate="visible"
                variants={staggerContainerVariants}
              >
                <motion.div variants={fadeInUpVariants}>
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#061c17]/40 backdrop-blur-md border border-[#10d08a]/35 text-xs font-semibold tracking-wide text-emerald-100">
                    <Sparkles className="w-3.5 h-3.5 text-[#10d08a]" />
                    Built for SUT Students
                  </span>
                </motion.div>

                <motion.h1
                  variants={fadeInUpVariants}
                  className="text-4xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight leading-[1.06] text-white"
                >
                  Reuse More.
                  <br />
                  <span className="text-emerald-200">Waste Less.</span>
                  <br />
                  <span className="bg-gradient-to-r from-[#a7f3d0] via-[#10d08a] to-white bg-clip-text text-transparent">
                    Share Better.
                  </span>
                </motion.h1>

                <motion.p
                  variants={fadeInUpVariants}
                  className="text-base sm:text-lg text-emerald-50/90 max-w-lg leading-relaxed"
                >
                  Your hyper-local campus exchange community. Swap textbooks, claim free lab
                  coats, or buy directly from classmates — zero shipping, zero middleman fees,
                  all right on campus.
                </motion.p>

                <motion.div
                  variants={fadeInUpVariants}
                  className="flex flex-col sm:flex-row gap-3.5 pt-1"
                >
                  <motion.div {...buttonTapProps}>
                    <Link
                      href={ROUTES.BROWSE}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-bold text-[#061c17] bg-white rounded-xl hover:bg-emerald-50 transition-colors shadow-xl shadow-black/20"
                    >
                      Browse Listings
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  </motion.div>

                  <motion.div {...buttonTapProps}>
                    <Link
                      href={isAuthenticated ? ROUTES.LISTINGS_CREATE : '/register'}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-semibold text-white bg-[#061c17]/40 backdrop-blur-md border border-white/30 rounded-xl hover:bg-[#061c17]/65 transition-colors"
                    >
                      {isAuthenticated ? '+ List an Item' : 'Join Free with your SUT email'}
                    </Link>
                  </motion.div>
                </motion.div>

                <motion.div
                  variants={fadeInUpVariants}
                  className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-emerald-100/90"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#10d08a]" />
                    Verified Students
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#10d08a]" />
                    Safe Campus Zones
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Leaf className="w-4 h-4 text-[#10d08a]" />
                    UN SDG 4, 10, 12 &amp; 13
                  </span>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* FULL-WIDTH BOTTOM METRICS + QUICK CTA FLEX BAR (Replaces the empty white bottom row!) */}
        <div className="relative z-30 w-full bg-[#061c17]/95 backdrop-blur-xl border-t border-emerald-400/20">
          <DemoNotice className="px-4 lg:px-10 pt-3 text-amber-200" />
          <div className="w-full px-4 lg:px-10 pt-3 pb-4 flex flex-wrap items-center justify-between gap-4">
            {/* Demo campus metrics */}
            <div className="flex flex-wrap items-center gap-5 sm:gap-8 lg:gap-10">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-lg bg-[#10d08a]/15 border border-[#10d08a]/25 flex items-center justify-center text-[#10d08a]">
                  <Repeat className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-lg font-extrabold text-white leading-none">
                    {totals.totalTransactions}
                  </div>
                  <div className="text-[11px] text-emerald-200/75 mt-0.5">Items Exchanged</div>
                </div>
              </div>

              <div className="hidden sm:block h-7 w-px bg-white/10" />

              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-lg bg-[#10d08a]/15 border border-[#10d08a]/25 flex items-center justify-center text-[#10d08a]">
                  <Recycle className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-lg font-extrabold text-white leading-none">
                    {totals.totalWasteDiverted.toFixed(1)} kg
                  </div>
                  <div className="text-[11px] text-emerald-200/75 mt-0.5">Waste Diverted</div>
                </div>
              </div>

              <div className="hidden sm:block h-7 w-px bg-white/10" />

              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-lg bg-[#10d08a]/15 border border-[#10d08a]/25 flex items-center justify-center text-[#10d08a]">
                  <Banknote className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-lg font-extrabold text-white leading-none">
                    {formatEgp(totals.totalMoneySaved)}
                  </div>
                  <div className="text-[11px] text-emerald-200/75 mt-0.5">Student Savings</div>
                </div>
              </div>

              <div className="hidden md:block h-7 w-px bg-white/10" />

              <div className="hidden md:flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-lg bg-[#10d08a]/15 border border-[#10d08a]/25 flex items-center justify-center text-[#10d08a]">
                  <Cloud className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-lg font-extrabold text-white leading-none">
                    {totals.totalCo2Avoided.toFixed(1)} kg
                  </div>
                  <div className="text-[11px] text-emerald-200/75 mt-0.5">CO₂e Avoided</div>
                </div>
              </div>
            </div>

            {/* Quick Action CTAs */}
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href={ROUTES.SWAP_HUB}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-lg transition-colors"
              >
                <Repeat className="w-3.5 h-3.5 text-[#10d08a]" />
                Explore Swaps
              </Link>
              <Link
                href="/buy-free?priceMax=0"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-lg transition-colors"
              >
                <Gift className="w-3.5 h-3.5 text-[#10d08a]" />
                Free Donations
              </Link>
              <Link
                href={ROUTES.IMPACT}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#061c17] bg-gradient-to-r from-[#10d08a] to-[#34d399] hover:brightness-110 rounded-lg transition-all shadow-sm"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                Impact Report
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          RECENT CAMPUS LISTINGS (Soft Mesh & Decorative Glows)
         ==================================================================== */}
      {recentListings.length > 0 && (
        <section className="relative py-20 overflow-hidden bg-gradient-to-b from-[#eef7f3] via-[#f4f8f6] to-white">
          <div
            className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-30"
            style={{ background: 'radial-gradient(circle, #10d08a 0%, transparent 70%)' }}
          />
          <div className="relative z-10 container mx-auto px-4">
            <div className="flex items-end justify-between mb-10">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100/80 text-emerald-800 mb-2">
                  ✨ Fresh on Campus
                </span>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">
                  Latest Campus Listings
                </h2>
                <p className="text-muted-foreground mt-1">
                  Textbooks, calculators, lab coats and drafting kits
                </p>
              </div>
              <Link
                href={ROUTES.BROWSE}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-emerald-800 bg-emerald-100/70 hover:bg-emerald-200/70 rounded-xl transition-colors"
              >
                View all
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================
          THREE EXCHANGE PILLARS (Sculpted Gradient Cards + Ambient Shapes)
         ==================================================================== */}
      <section className="relative py-24 overflow-hidden bg-gradient-to-br from-[#e9f7f1] via-[#f6fbf9] to-[#e6f3f8]">
        {/* Decorative floating shapes */}
        <div
          className="pointer-events-none absolute top-10 right-10 w-72 h-72 rounded-full blur-3xl opacity-35"
          style={{ background: 'radial-gradient(circle, #34d399 0%, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-16 left-12 w-80 h-80 rounded-full blur-3xl opacity-30"
          style={{ background: 'radial-gradient(circle, #38bdf8 0%, transparent 70%)' }}
        />

        <div className="relative z-10 container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-600/10 text-emerald-800 border border-emerald-600/20 mb-3">
              Circular Campus Economy
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 mb-3">
              Three Ways to Share on Campus
            </h2>
            <p className="text-muted-foreground">
              Whether you want to trade a textbook, pass on a lab coat, or buy a calculator for less.
            </p>
          </div>

          <motion.div
            className="grid md:grid-cols-3 gap-7 max-w-5xl mx-auto"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainerVariants}
          >
            <Link href={ROUTES.BUY_FREE} className="block group">
              <motion.div
                variants={fadeInUpVariants}
                whileHover={{ y: -8 }}
                className="relative overflow-hidden h-full bg-white/90 backdrop-blur-md border border-emerald-200/70 rounded-3xl p-8 space-y-4 shadow-md shadow-emerald-950/5 group-hover:shadow-xl group-hover:border-emerald-400 transition-all"
              >
                <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-emerald-100/70 group-hover:scale-125 transition-transform duration-300" />
                <div className="relative w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-700 text-white rounded-2xl flex items-center justify-center shadow-md">
                  <Banknote className="w-6 h-6" />
                </div>
                <h3 className="relative text-xl font-bold text-slate-900">Buy &amp; Sell</h3>
                <p className="relative text-muted-foreground text-sm leading-relaxed">
                  List items for sale or find great deals from your classmates. Keep money in the
                  student community with zero middleman fees.
                </p>
                <span className="relative inline-flex items-center gap-1 text-xs font-bold text-emerald-700 pt-1">
                  Browse Deals <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </motion.div>
            </Link>

            <Link href={ROUTES.SWAP_HUB} className="block group">
              <motion.div
                variants={fadeInUpVariants}
                whileHover={{ y: -8 }}
                className="relative overflow-hidden h-full bg-white/90 backdrop-blur-md border border-sky-200/80 rounded-3xl p-8 space-y-4 shadow-md shadow-sky-950/5 group-hover:shadow-xl group-hover:border-sky-400 transition-all"
              >
                <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-sky-100/70 group-hover:scale-125 transition-transform duration-300" />
                <div className="relative w-12 h-12 bg-gradient-to-br from-sky-500 to-blue-700 text-white rounded-2xl flex items-center justify-center shadow-md">
                  <Repeat className="w-6 h-6" />
                </div>
                <h3 className="relative text-xl font-bold text-slate-900">Swap Items</h3>
                <p className="relative text-muted-foreground text-sm leading-relaxed">
                  Trade directly with other students. Exchange textbooks, calculators, and lab gear
                  without spending any money.
                </p>
                <span className="relative inline-flex items-center gap-1 text-xs font-bold text-blue-700 pt-1">
                  Open Swap Hub <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </motion.div>
            </Link>

            <Link href="/buy-free?priceMax=0" className="block group">
              <motion.div
                variants={fadeInUpVariants}
                whileHover={{ y: -8 }}
                className="relative overflow-hidden h-full bg-white/90 backdrop-blur-md border border-teal-200/80 rounded-3xl p-8 space-y-4 shadow-md shadow-teal-950/5 group-hover:shadow-xl group-hover:border-teal-400 transition-all"
              >
                <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-teal-100/70 group-hover:scale-125 transition-transform duration-300" />
                <div className="relative w-12 h-12 bg-gradient-to-br from-[#10d08a] to-teal-600 text-white rounded-2xl flex items-center justify-center shadow-md">
                  <Heart className="w-6 h-6" />
                </div>
                <h3 className="relative text-xl font-bold text-slate-900">Donate &amp; Give</h3>
                <p className="relative text-muted-foreground text-sm leading-relaxed">
                  Pay it forward by donating items you no longer need. Help fellow students save
                  money and keep useful goods out of landfills.
                </p>
                <span className="relative inline-flex items-center gap-1 text-xs font-bold text-teal-700 pt-1">
                  Claim Free Items <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </motion.div>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ====================================================================
          SUSTAINABILITY BANNER (With Animated Interconnected Network)
         ==================================================================== */}
      <section className="relative py-20 px-4 bg-gradient-to-b from-[#e6f3f8]/50 to-[#eef7f3]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden max-w-5xl mx-auto bg-gradient-to-br from-[#061c17] via-[#065f46] to-[#009f6b] rounded-3xl p-10 md:p-16 text-center text-white shadow-2xl border border-emerald-400/20"
        >
          <NetworkBackground className="absolute inset-0" opacity={0.4} />
          <div className="relative z-10 max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-white/12 border border-white/20 text-emerald-100 mb-4">
              🌱 UN SDG 4, 10, 12 &amp; 13 • Egypt Vision 2030
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4 tracking-tight">
              Making Campus Sustainable, One Exchange at a Time
            </h2>
            <p className="text-base md:text-lg text-emerald-50/90 mb-8">
              Every item you reuse helps reduce landfill waste and carbon emissions. Explore our
              demo diversion totals, category breakdowns, and our Student Hall of Fame.
            </p>
            <motion.div {...buttonTapProps}>
              <Link
                href={ROUTES.IMPACT}
                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-[#061c17] font-bold rounded-xl hover:bg-emerald-50 transition-colors shadow-xl"
              >
                See Our Impact Dashboard
                <ArrowRight className="w-5 h-5" />
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
