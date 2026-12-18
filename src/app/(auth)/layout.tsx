import Image from 'next/image';
import { ShieldCheck, MapPin, Leaf } from 'lucide-react';
import { NetworkBackground } from '@/components/ui/network-background';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative h-[100dvh] pt-16 overflow-hidden flex items-center justify-center bg-gradient-to-br from-[#061c17] via-[#064e3b] to-[#009f6b] px-4 py-4">
      <NetworkBackground className="absolute inset-0" opacity={0.4} />
      <div
        className="pointer-events-none absolute -bottom-32 -left-24 w-96 h-96 rounded-full blur-3xl opacity-30"
        style={{ background: 'radial-gradient(circle, #10d08a 0%, transparent 70%)' }}
      />

      {/* Compact Split Auth Card — Guaranteed to fit within 100dvh with zero overflow */}
      <div className="relative z-10 w-full max-w-4xl max-h-[calc(100dvh-5.5rem)] grid md:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-emerald-400/25 bg-white/95 backdrop-blur-xl">
        {/* Left Campus Visual Panel */}
        <div className="hidden md:flex md:col-span-5 relative flex-col justify-between p-7 text-white overflow-hidden bg-[#061c17]">
          <Image
            src="/hero-campus-exchange.jpg"
            alt="Students exchanging items on campus"
            fill
            priority
            className="object-cover object-[35%_center] opacity-40"
            sizes="40vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#061c17] via-[#064e3b]/80 to-[#061c17]/60" />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/12 border border-white/20 text-emerald-100 backdrop-blur-sm">
              ✨ Reuse • Exchange • Connect
            </span>
          </div>

          <div className="relative z-10 space-y-5">
            <div>
              <h2 className="text-2xl font-extrabold leading-tight tracking-tight">
                Your Campus
                <br />
                <span className="text-[#10d08a]">Circular Economy</span>
              </h2>
              <p className="text-xs text-emerald-100/85 mt-2 leading-relaxed">
                Swap textbooks, claim free lab coats, and save money while keeping campus
                waste out of landfills.
              </p>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-white/15 text-xs text-emerald-50/90">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#10d08a] flex-shrink-0" />
                <span>SUT students only (@sutech.edu.eg)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#10d08a] flex-shrink-0" />
                <span>Safe on-campus meetup zones</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Leaf className="w-4 h-4 text-[#10d08a] flex-shrink-0" />
                <span>Prototype impact dashboard: UN SDG 4, 10, 12 &amp; 13</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-6 sm:p-8 flex items-center justify-center overflow-y-auto">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
