import Link from 'next/link';
import Image from 'next/image';
import { ROUTES } from '@/lib/constants';

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-emerald-400/15 bg-[#061c17] text-emerald-100/80 mt-auto">
      {/* Subtle decorative emerald glow */}
      <div
        className="pointer-events-none absolute -top-24 right-1/4 w-96 h-48 rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #10d08a 0%, transparent 70%)' }}
      />

      <div className="relative container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2 space-y-3">
            <Link href={ROUTES.HOME} className="inline-flex items-center gap-2.5">
              <div className="relative w-9 h-9 rounded-xl overflow-hidden ring-1 ring-emerald-400/30">
                <Image
                  src="/weswap-icon.jpeg"
                  alt="We-Swap"
                  fill
                  className="object-cover"
                  sizes="36px"
                />
              </div>
              <span className="text-lg font-bold text-white">
                We-<span className="text-[#10d08a]">Swap</span>
              </span>
            </Link>
            <p className="text-sm text-emerald-100/70 max-w-md leading-relaxed">
              Reuse • Exchange • Connect. A hyper-localized campus circular economy platform
              helping university students buy, sell, swap, and donate goods with zero shipping
              and zero waste.
            </p>
            <div className="flex items-center gap-2 text-xs pt-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#10d08a]/15 text-[#10d08a] border border-[#10d08a]/25 font-medium">
                UN SDG 12
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400/15 text-emerald-200 border border-emerald-400/25 font-medium">
                UN SDG 13
              </span>
            </div>
          </div>

          {/* Marketplace */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Marketplace</h3>
            <ul className="space-y-2 text-sm text-emerald-100/70">
              <li>
                <Link href={ROUTES.BROWSE} className="hover:text-[#10d08a] transition-colors">
                  Browse All
                </Link>
              </li>
              <li>
                <Link href={ROUTES.SWAP_HUB} className="hover:text-[#10d08a] transition-colors">
                  Swap Hub
                </Link>
              </li>
              <li>
                <Link href={ROUTES.BUY_FREE} className="hover:text-[#10d08a] transition-colors">
                  Buy &amp; Free
                </Link>
              </li>
              <li>
                <Link href={ROUTES.LISTINGS_CREATE} className="hover:text-[#10d08a] transition-colors">
                  List an Item
                </Link>
              </li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Community</h3>
            <ul className="space-y-2 text-sm text-emerald-100/70">
              <li>
                <Link href={ROUTES.IMPACT} className="hover:text-[#10d08a] transition-colors">
                  Campus Impact
                </Link>
              </li>
              <li>
                <Link href="/chat" className="hover:text-[#10d08a] transition-colors">
                  Messages
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-[#10d08a] transition-colors">
                  My Profile
                </Link>
              </li>
              <li>
                <Link href="/listings/mine" className="hover:text-[#10d08a] transition-colors">
                  My Listings
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-100/50">
          <p>© {new Date().getFullYear()} We-Swap Campus Exchange. Built for university sustainability.</p>
          <p>Always meet in well-lit, verified campus safe meetup zones.</p>
        </div>
      </div>
    </footer>
  );
}
