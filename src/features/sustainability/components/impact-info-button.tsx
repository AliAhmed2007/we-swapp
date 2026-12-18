'use client';

import { useState } from 'react';
import { Info, X, Recycle, Banknote, Cloud, CheckCircle2 } from 'lucide-react';

interface ImpactInfoButtonProps {
  label?: string;
  variant?: 'light' | 'dark';
}

const CATEGORY_BASELINES = [
  { name: 'Furniture', weight: '15.0 kg', value: '1,500 EGP' },
  { name: 'Musical Instruments', weight: '3.0 kg', value: '2,500 EGP' },
  { name: 'Kitchen & Dining', weight: '2.0 kg', value: '400 EGP' },
  { name: 'Sports & Outdoors', weight: '1.5 kg', value: '400 EGP' },
  { name: 'Textbooks', weight: '1.2 kg', value: '200 EGP' },
  { name: 'Home Decor / Other', weight: '1.0 kg', value: '250 / 200 EGP' },
  { name: 'Electronics', weight: '0.5 kg', value: '600 EGP' },
  { name: 'Clothing', weight: '0.3 kg', value: '250 EGP' },
  { name: 'School Supplies', weight: '0.2 kg', value: '300 EGP' },
];

export function ImpactInfoButton({
  label = 'How is this calculated?',
  variant = 'light',
}: ImpactInfoButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
          variant === 'dark'
            ? 'bg-white/12 hover:bg-white/20 text-emerald-100 border border-white/20 backdrop-blur-sm'
            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
        }`}
        aria-label="How sustainability impact is calculated"
      >
        <Info className="w-3.5 h-3.5" />
        <span>{label}</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[70] bg-[#041410]/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white border border-emerald-200 rounded-2xl shadow-2xl p-6 space-y-5 text-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Info className="w-5 h-5 text-primary-emerald" />
                  How Sustainability Impact Is Calculated
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Logged automatically whenever a student marks a listing as Completed.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 3 Core Formulas */}
            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70 space-y-1.5">
                <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <Recycle className="w-4 h-4 text-emerald-600" />
                  Waste Diverted
                </div>
                <p className="text-slate-600 leading-relaxed">
                  Uses the item category&apos;s average unit weight (kg) kept out of campus landfills.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/70 space-y-1.5">
                <div className="font-bold text-blue-900 flex items-center gap-1.5">
                  <Cloud className="w-4 h-4 text-blue-600" />
                  CO₂e Avoided
                </div>
                <p className="text-slate-600 leading-relaxed">
                  <strong>Electronics:</strong> 30 kg/device. <strong>Books/Supplies:</strong> 1.8× weight. <strong>Other goods:</strong> 2.0× weight. Source: team planning estimates.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/70 space-y-1.5">
                <div className="font-bold text-amber-900 flex items-center gap-1.5">
                  <Banknote className="w-4 h-4 text-amber-600" />
                  Community Savings
                </div>
                <p className="text-slate-600 leading-relaxed">
                  <strong>Donate:</strong> 1× avg value. <strong>Swap:</strong> 1.5× avg value. <strong>Sell:</strong> max(0, avg value − price).
                </p>
              </div>
            </div>

            {/* Category Baseline Table */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Category Baseline Constants
              </h4>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted/60 text-muted-foreground">
                    <tr>
                      <th className="px-3.5 py-2 font-semibold">Category</th>
                      <th className="px-3.5 py-2 font-semibold">Avg Weight</th>
                      <th className="px-3.5 py-2 font-semibold">Avg Retail Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {CATEGORY_BASELINES.map((row) => (
                      <tr key={row.name}>
                        <td className="px-3.5 py-2 font-medium">{row.name}</td>
                        <td className="px-3.5 py-2 text-muted-foreground">{row.weight}</td>
                        <td className="px-3.5 py-2 text-muted-foreground">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-primary-emerald" />
                Aligned with UN SDG 4, 10, 12 &amp; 13
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-4 py-2 font-semibold text-white bg-gradient-to-r from-[#047857] to-[#10d08a] rounded-lg hover:brightness-105"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
