'use client';

import React from 'react';
import { motion } from 'motion/react';

export function TrustScoreRing({
  score = 88,
  label = 'Plant Trust Score',
  sublabel = 'Low Risk • IoT-Verified',
}: {
  score?: number;
  label?: string;
  sublabel?: string;
}) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl border border-[#E5EAE5]">
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128">
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="#E5EAE5"
            strokeWidth="10"
          />
          <motion.circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="#07865B"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            whileInView={{ strokeDashoffset }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-[#18251F]">{score}</span>
          <span className="text-[11px] font-medium text-slate-500">/ 100</span>
        </div>
      </div>
      <div className="mt-3 text-sm font-semibold text-[#18251F]">{label}</div>
      <div className="text-xs text-[#07865B] font-medium mt-0.5">{sublabel}</div>
    </div>
  );
}
