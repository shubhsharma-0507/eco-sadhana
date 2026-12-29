'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { ShieldCheck } from 'lucide-react';

interface PlantScoreItem {
  _id: string;
  name: string;
  plantCode: string;
  verificationType: string;
  latestTrustScore: number;
  riskCategory: string;
}

export default function TrustScorePage() {
  const [plants, setPlants] = useState<PlantScoreItem[]>([]);

  useEffect(() => {
    fetch('/api/plants')
      .then((res) => res.json())
      .then((d) => setPlants(d.plants || []));
  }, []);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Plant Trust Score (0–100)</h1>
          <p className="text-sm text-slate-600">
            Platform-defined risk categories: 80–100 Low Risk • 60–79 Moderate Risk • 40–59 High Risk • 0–39 Critical Risk.
            These are not official CPCB ratings.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {plants.map((p) => (
            <div key={p._id} className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-900">{p.name}</div>
                  <div className="text-xs text-slate-500">
                    {p.plantCode} • {p.verificationType}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xl font-bold text-emerald-700">
                  <ShieldCheck className="w-5 h-5" />
                  {p.latestTrustScore}/100
                </div>
              </div>

              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-600 h-full rounded-full"
                  style={{ width: `${p.latestTrustScore}%` }}
                />
              </div>

              <div className="flex justify-between text-xs text-slate-600">
                <span>Risk Category: {p.riskCategory}</span>
                <span>
                  {p.verificationType === 'DOCUMENT_FIRST'
                    ? 'MSME Confidence: Document-First (No IoT)'
                    : 'IoT Confidence: MFM384 Verified'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
