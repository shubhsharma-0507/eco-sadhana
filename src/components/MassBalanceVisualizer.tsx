'use client';

import React from 'react';
import { motion } from 'motion/react';

export function MassBalanceVisualizer() {
  const segments = [
    { label: 'Recycled Output (85%)', kg: '6,800 kg', pct: 85, color: 'bg-[#07865B]' },
    { label: 'Residue / Reject (11.25%)', kg: '900 kg', pct: 11.25, color: 'bg-[#B7E36A]' },
    { label: 'Processing Loss (3.75%)', kg: '300 kg', pct: 3.75, color: 'bg-[#123D2B]' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#E5EAE5] p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Automated Mass Balance (Demo Batch)
          </div>
          <div className="text-lg font-bold text-[#18251F] mt-0.5">
            8,000 kg Input = 6,800 + 900 + 300 kg
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F7F9F5] text-[#07865B] border border-[#E5EAE5]">
          Δ 0.00 kg • Reconciled
        </span>
      </div>

      <div className="h-4 w-full rounded-full bg-[#F7F9F5] overflow-hidden flex border border-[#E5EAE5]">
        {segments.map((seg, i) => (
          <motion.div
            key={seg.label}
            className={`${seg.color} h-full`}
            initial={{ width: 0 }}
            whileInView={{ width: `${seg.pct}%` }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: i * 0.15, ease: 'easeOut' }}
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3 pt-1">
        {segments.map((seg) => (
          <div key={seg.label} className="p-2.5 rounded-lg bg-[#F7F9F5] border border-[#E5EAE5]">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
              <span className={`w-2 h-2 rounded-full ${seg.color}`} />
              {seg.label}
            </div>
            <div className="text-sm font-bold text-[#18251F] mt-1">{seg.kg}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
