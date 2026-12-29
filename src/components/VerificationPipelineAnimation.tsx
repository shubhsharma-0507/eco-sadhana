'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Scale, Cpu, Wifi, ShieldCheck, Hash, Coins } from 'lucide-react';

const STAGES = [
  { id: 'waste', label: 'Waste & Weighbridge', sub: 'Input / Output (kg)', icon: Scale },
  { id: 'mfm384', label: 'Selec MFM384', sub: 'kW, kWh, Runtime', icon: Cpu },
  { id: 'gateway', label: 'RS-485 Gateway', sub: 'Modbus RTU → API', icon: Wifi },
  { id: 'verify', label: 'Verification Engine', sub: 'Mass Balance & Rules', icon: ShieldCheck },
  { id: 'hash', label: 'SHA-256 Ledger', sub: 'Tamper-Evident Hash', icon: Hash },
  { id: 'credit', label: 'Digital Credit', sub: 'Platform-Verified', icon: Coins },
];

export function VerificationPipelineAnimation() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Live Machine-Verified Data Pipeline
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
          <motion.span
            className="w-1.5 h-1.5 rounded-full bg-emerald-600"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
          Custom SVG + Motion (MIT)
        </span>
      </div>

      {/* Animated SVG Data Flow Line */}
      <div className="relative mb-4 hidden sm:block">
        <svg viewBox="0 0 600 24" className="w-full h-6" fill="none">
          <line x1="20" y1="12" x2="580" y2="12" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
          <motion.line
            x1="20"
            y1="12"
            x2="580"
            y2="12"
            stroke="#059669"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="18 28"
            animate={{ strokeDashoffset: [0, -92] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
          />
        </svg>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          return (
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center text-center"
            >
              <motion.div
                className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 mb-2"
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 2.4, repeat: Infinity, delay: idx * 0.35 }}
              >
                <Icon className="w-4 h-4" />
              </motion.div>
              <div className="text-xs font-semibold text-slate-900 leading-tight">{stage.label}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{stage.sub}</div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
