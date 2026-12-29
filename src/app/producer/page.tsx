'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { Building2, ArrowRightLeft, CheckCircle2 } from 'lucide-react';

interface ProducerProfile {
  companyName: string;
  brandName: string;
  eprRegistrationNo: string;
  annualTargetCredits: number;
  fulfilledCredits: number;
  retiredCredits: number;
  complianceYear: string;
}

interface CreditItem {
  _id: string;
  creditCode: string;
  materialCategory: string;
  availableCredits: number;
  allocatedCredits: number;
  retiredCredits: number;
  plantId?: { name: string; latestTrustScore: number };
}

export default function ProducerDashboardPage() {
  const [producer, setProducer] = useState<ProducerProfile | null>(null);
  const [credits, setCredits] = useState<CreditItem[]>([]);
  const [message, setMessage] = useState('');

  async function loadData() {
    const [pRes, cRes] = await Promise.all([fetch('/api/producers'), fetch('/api/credits')]);
    const pData = await pRes.json();
    const cData = await cRes.json();
    setProducer(pData.producer || null);
    setCredits(cData.credits || []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAcquire(creditId: string, qty: number) {
    setMessage('');
    const res = await fetch('/api/credits/transfer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ creditId, quantity: qty }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage(`Acquired ${qty} Platform-Verified Digital Credits!`);
      loadData();
    } else {
      setMessage(data.error || 'Transfer failed');
    }
  }

  async function handleRetire(creditId: string, qty: number) {
    setMessage('');
    const res = await fetch('/api/credits/retire', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ creditId, quantity: qty }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage(`Retired ${qty} credits toward EPR obligation.`);
      loadData();
    } else {
      setMessage(data.error || 'Retire failed');
    }
  }

  const progress =
    producer && producer.annualTargetCredits > 0
      ? Math.min(100, Math.round((producer.fulfilledCredits / producer.annualTargetCredits) * 100))
      : 0;

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Brand / Producer / PIBO Dashboard</h1>
          <p className="text-sm text-slate-600">
            Manage EPR obligations, acquire Platform-Verified Digital Credits, and retire credits.
          </p>
        </div>

        {message && (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
            {message}
          </div>
        )}

        {producer && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Building2 className="w-6 h-6 text-emerald-700" />
                <div>
                  <div className="font-bold text-slate-900">{producer.companyName}</div>
                  <div className="text-xs text-slate-500">
                    {producer.eprRegistrationNo} • {producer.complianceYear}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-emerald-700">{progress}%</div>
                <div className="text-xs text-slate-500">EPR Target Fulfilled</div>
              </div>
            </div>

            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
              <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${progress}%` }} />
            </div>

            <div className="grid grid-cols-3 gap-4 pt-2 text-center">
              <div className="p-3 rounded-lg bg-slate-50">
                <div className="text-xs text-slate-500">Annual Target</div>
                <div className="text-lg font-bold text-slate-900">{producer.annualTargetCredits}</div>
              </div>
              <div className="p-3 rounded-lg bg-emerald-50">
                <div className="text-xs text-emerald-700">Fulfilled</div>
                <div className="text-lg font-bold text-emerald-800">{producer.fulfilledCredits}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50">
                <div className="text-xs text-slate-500">Retired</div>
                <div className="text-lg font-bold text-slate-900">{producer.retiredCredits}</div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <div className="px-5 py-3.5 border-b border-slate-200 font-semibold text-sm text-slate-900">
            Available & Owned Digital Credits
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Credit ID</th>
                <th className="px-4 py-3">Recycler Plant</th>
                <th className="px-4 py-3">Material</th>
                <th className="px-4 py-3">Available</th>
                <th className="px-4 py-3">Allocated</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {credits.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold">{c.creditCode}</td>
                  <td className="px-4 py-3 text-xs">
                    {c.plantId?.name} (Trust: {c.plantId?.latestTrustScore}/100)
                  </td>
                  <td className="px-4 py-3 text-xs">{c.materialCategory}</td>
                  <td className="px-4 py-3 font-semibold text-emerald-700">{c.availableCredits}</td>
                  <td className="px-4 py-3">{c.allocatedCredits}</td>
                  <td className="px-4 py-3 space-x-2">
                    {c.availableCredits >= 1 && (
                      <button
                        onClick={() => handleAcquire(c._id, 1)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-emerald-700 text-white rounded hover:bg-emerald-800"
                      >
                        <ArrowRightLeft className="w-3 h-3" /> Acquire 1
                      </button>
                    )}
                    {c.allocatedCredits >= 1 && (
                      <button
                        onClick={() => handleRetire(c._id, 1)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-slate-800 text-white rounded hover:bg-slate-900"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Retire 1
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
