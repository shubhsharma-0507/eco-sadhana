'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import { Factory, PackageCheck, Coins, AlertTriangle, ShieldCheck, ArrowRight } from 'lucide-react';

interface OverviewData {
  role: string;
  kpis: {
    totalPlants: number;
    iotPlants: number;
    documentFirstPlants: number;
    totalInputKg: number;
    totalOutputKg: number;
    totalResidueKg: number;
    verifiedBatches: number;
    pendingBatches: number;
    totalCredits: number;
    openAnomalies: number;
    avgTrustScore: number;
  };
  batchChart: Array<{
    name: string;
    inputKg: number;
    outputKg: number;
    yieldPercent: number;
    energyKwh: number;
  }>;
  recentReadings: Array<{
    time: string;
    activePowerKw: number;
    energyKwh: number;
  }>;
  isDemoDataset: boolean;
}

export default function DashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/overview')
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Overview Dashboard</h1>
            <p className="text-sm text-slate-600">
              Real-time MongoDB-backed recycling operations, telemetry, and verification metrics.
            </p>
          </div>
          {data?.isDemoDataset && (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
              Seeded Indian Recycling Demo Dataset Active
            </span>
          )}
        </div>

        {loading || !data ? (
          <div className="p-8 bg-white rounded-xl border border-slate-200 text-sm text-slate-500">
            Loading dashboard metrics...
          </div>
        ) : (
          <>
            {/* KPI Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                  <span>Registered Plants</span>
                  <Factory className="w-4 h-4 text-emerald-700" />
                </div>
                <div className="mt-2 text-2xl font-bold text-slate-900">{data.kpis.totalPlants}</div>
                <div className="mt-1 text-xs text-slate-500">
                  {data.kpis.iotPlants} IoT • {data.kpis.documentFirstPlants} MSME
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                  <span>Verified Output</span>
                  <PackageCheck className="w-4 h-4 text-emerald-700" />
                </div>
                <div className="mt-2 text-2xl font-bold text-slate-900">
                  {(data.kpis.totalOutputKg / 1000).toFixed(2)} T
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {data.kpis.verifiedBatches} verified • {data.kpis.pendingBatches} pending
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                  <span>Digital Credits</span>
                  <Coins className="w-4 h-4 text-emerald-700" />
                </div>
                <div className="mt-2 text-2xl font-bold text-slate-900">{data.kpis.totalCredits}</div>
                <div className="mt-1 text-xs text-slate-500">Platform-Verified Credits</div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                  <span>Avg Trust Score</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                </div>
                <div className="mt-2 text-2xl font-bold text-slate-900">{data.kpis.avgTrustScore}/100</div>
                <div className="mt-1 text-xs text-slate-500">Dynamic 5-factor score</div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                  <span>Open Anomalies</span>
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                </div>
                <div className="mt-2 text-2xl font-bold text-slate-900">{data.kpis.openAnomalies}</div>
                <div className="mt-1 text-xs text-slate-500">Flagged for review</div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white p-5 rounded-xl border border-slate-200">
                <h2 className="text-sm font-semibold text-slate-900 mb-4">
                  Batch Waste Input vs Recycled Output (kg)
                </h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.batchChart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="inputKg" name="Input (kg)" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="outputKg" name="Output (kg)" fill="#059669" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200">
                <h2 className="text-sm font-semibold text-slate-900 mb-4">
                  Selec MFM384 Active Power Telemetry (kW)
                </h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.recentReadings}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="activePowerKw"
                        name="Active Power (kW)"
                        stroke="#059669"
                        fill="#D1FAE5"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid sm:grid-cols-3 gap-4">
              <Link
                href="/batches"
                className="p-4 bg-white rounded-xl border border-slate-200 hover:border-emerald-300 flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold text-sm text-slate-900">Log Weighbridge Batch</div>
                  <div className="text-xs text-slate-500">Run Mass Balance & mint credits</div>
                </div>
                <ArrowRight className="w-4 h-4 text-emerald-700" />
              </Link>
              <Link
                href="/telemetry"
                className="p-4 bg-white rounded-xl border border-slate-200 hover:border-emerald-300 flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold text-sm text-slate-900">IoT Telemetry Simulator</div>
                  <div className="text-xs text-slate-500">Stream MFM384 readings via API</div>
                </div>
                <ArrowRight className="w-4 h-4 text-emerald-700" />
              </Link>
              <Link
                href="/documents"
                className="p-4 bg-white rounded-xl border border-slate-200 hover:border-emerald-300 flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold text-sm text-slate-900">Upload Compliance Docs</div>
                  <div className="text-xs text-slate-500">GST, E-Way Bill & CTO records</div>
                </div>
                <ArrowRight className="w-4 h-4 text-emerald-700" />
              </Link>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
