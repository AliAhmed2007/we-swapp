'use client';

import { motion } from 'framer-motion';
import { NetworkBackground } from './network-background';

type HeroVariant = 'emerald' | 'swap' | 'buy' | 'impact' | 'slate';

const VARIANT_GRADIENTS: Record<HeroVariant, string> = {
  emerald: 'from-[#061c17] via-[#064e3b] to-[#009f6b]',
  swap: 'from-[#071a2b] via-[#0c4a6e] to-[#047857]',
  buy: 'from-[#062018] via-[#047857] to-[#10b981]',
  impact: 'from-[#051b14] via-[#065f46] to-[#059669]',
  slate: 'from-[#09151c] via-[#0f3d33] to-[#047857]',
};

interface PageHeroProps {
  badge?: string;
  title: string;
  description: string;
  variant?: HeroVariant;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export function PageHero({
  badge,
  title,
  description,
  variant = 'emerald',
  actions,
  children,
}: PageHeroProps) {
  return (
    <section
      className={`relative overflow-hidden bg-gradient-to-br ${VARIANT_GRADIENTS[variant]} text-white`}
    >
      {/* Animated interconnected network background */}
      <NetworkBackground className="absolute inset-0" opacity={0.35} />

      {/* Ambient decorative shapes */}
      <div
        className="pointer-events-none absolute -left-24 -bottom-24 w-72 h-72 rounded-full blur-3xl opacity-25"
        style={{ background: 'radial-gradient(circle, #10d08a 0%, transparent 70%)' }}
      />

      <div className="relative z-10 container mx-auto px-4 pt-10 pb-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-2xl space-y-2.5"
          >
            {badge && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/12 border border-white/20 text-emerald-100 backdrop-blur-sm">
                {badge}
              </span>
            )}
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              {title}
            </h1>
            <p className="text-sm md:text-base text-emerald-100/85 leading-relaxed">
              {description}
            </p>
          </motion.div>

          {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
        </div>

        {children && <div className="mt-6">{children}</div>}
      </div>

      {/* Subtle organic curved bottom wave */}
      <svg
        viewBox="0 0 1440 44"
        preserveAspectRatio="none"
        className="relative z-10 block w-full h-7 md:h-9 text-[#f4f8f6]"
        aria-hidden="true"
      >
        <path
          d="M0,22 C360,52 1080,-8 1440,24 L1440,44 L0,44 Z"
          fill="currentColor"
        />
      </svg>
    </section>
  );
}
