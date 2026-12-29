'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { AlertTriangle } from 'lucide-react';

interface AnomalyItem {
  _id: string;
  code: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  plantId: { _id: string; name: string; plantCode: string };
  batchId?: { _id: string; batchCode: string };
  detectedAt: string;
  suggestedAction: string;
  reviewStatus: string;
}

export default function AnomaliesPage() {
  const [anomalies, setAnomalies] = useState<AnomalyItem[]>([]);

  async function loadAnomalies() {
    const res = await fetch('/api/anomalies');
    const data = await res.json();
    setAnomalies(data.anomalies || []);
  }

  useEffect(() => {
    loadAnomalies();
  }, []);

  async function updateStatus(id: string, reviewStatus: 'RESOLVED' | 'DISMISSED') {
    const res = await fetch(`/api/anomalies/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewStatus }),
    });
    if (res.ok) loadAnomalies();
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Verification & Anomaly Detection</h1>
          <p className="text-sm text-slate-600">
            Explainable cross-verification rules. Mismatches trigger auditor review rather than automatic fraud accusations.
          </p>
        </div>

        <div className="space-y-3">
          {anomalies.length === 0 ? (
            <div className="bg-white p-6 rounded-xl border border-slate-200 text-sm text-slate-500">
              No anomalies detected.
            </div>
          ) : (
            anomalies.map((a) => (
              <div key={a._id} className="bg-white p-5 rounded-xl border border-slate-200 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle
                      className={`w-4 h-4 ${
                        a.severity === 'CRITICAL' ? 'text-red-600' : 'text-amber-600'
                      }`}
                    />
                    <span className="font-semibold text-sm text-slate-900">{a.code}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        a.severity === 'CRITICAL'
                          ? 'bg-red-100 text-red-800'
                          : a.severity === 'HIGH'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {a.severity}
                    </span>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded bg-slate-100 text-slate-700">
                    {a.reviewStatus}
                  </span>
                </div>
                <p className="text-sm text-slate-700">{a.description}</p>
                <div className="text-xs text-slate-500">
                  Plant: {a.plantId?.name} {a.batchId ? `• Batch: ${a.batchId.batchCode}` : ''}
                </div>
                <div className="text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                  Suggested Action: {a.suggestedAction}
                </div>
                {a.reviewStatus === 'OPEN' && (
                  <div className="pt-2 flex gap-2">
                    <button
                      onClick={() => updateStatus(a._id, 'RESOLVED')}
                      className="px-3 py-1 text-xs font-semibold bg-emerald-700 text-white rounded hover:bg-emerald-800"
                    >
                      Mark Resolved
                    </button>
                    <button
                      onClick={() => updateStatus(a._id, 'DISMISSED')}
                      className="px-3 py-1 text-xs font-semibold bg-slate-100 text-slate-700 rounded hover:bg-slate-200"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
