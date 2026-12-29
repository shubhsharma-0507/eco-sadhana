'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { Coins, ShieldCheck, CheckCircle2, AlertTriangle } from 'lucide-react';

interface CreditItem {
  _id: string;
  creditCode: string;
  materialCategory: string;
  totalCredits: number;
  availableCredits: number;
  allocatedCredits: number;
  retiredCredits: number;
  status: string;
  verificationHash: string;
  plantId?: { name: string; plantCode: string };
  batchId?: { _id: string; batchCode: string };
}

interface TxItem {
  _id: string;
  transactionCode: string;
  action: string;
  quantity: number;
  notes: string;
  txHash: string;
  ledgerMode: string;
  createdAt: string;
}

export default function CreditsPage() {
  const [credits, setCredits] = useState<CreditItem[]>([]);
  const [transactions, setTransactions] = useState<TxItem[]>([]);
  const [verifyResult, setVerifyResult] = useState<string>('');

  useEffect(() => {
    fetch('/api/credits')
      .then((res) => res.json())
      .then((d) => {
        setCredits(d.credits || []);
        setTransactions(d.transactions || []);
      });
  }, []);

  async function verifyBatchHash(batchId: string) {
    const res = await fetch(`/api/verification/${batchId}`);
    const data = await res.json();
    if (data.integrity) {
      setVerifyResult(
        data.integrity.isValid
          ? `VERIFIED: Batch ${data.batch.batchCode} SHA-256 hash matches (${data.integrity.recalculatedHash.slice(0, 18)}...)`
          : `TAMPER ALERT: ${data.integrity.reason}`
      );
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Digital Credit Ledger & Hash Verification</h1>
            <p className="text-sm text-slate-600">
              1 Tonne Verified Net Recycled Output = 1 Platform-Verified Digital Credit (Prototype rule, not official CPCB EPR certificates).
            </p>
          </div>
        </div>

        {verifyResult && (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2">
            {verifyResult.startsWith('VERIFIED') ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{verifyResult}</span>
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <div className="px-5 py-3.5 border-b border-slate-200 font-semibold text-sm text-slate-900 flex items-center gap-2">
            <Coins className="w-4 h-4 text-emerald-700" />
            <span>Platform-Verified Digital Credits</span>
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Credit ID</th>
                <th className="px-4 py-3">Plant / Batch</th>
                <th className="px-4 py-3">Total / Available</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">SHA-256 Hash</th>
                <th className="px-4 py-3">Verify</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {credits.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">{c.creditCode}</td>
                  <td className="px-4 py-3 text-xs">
                    <div>{c.plantId?.name}</div>
                    <div className="text-slate-500">{c.batchId?.batchCode}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {c.totalCredits} / <span className="font-semibold text-emerald-700">{c.availableCredits} avail</span>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium">{c.status}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">
                    {c.verificationHash?.slice(0, 16)}...
                  </td>
                  <td className="px-4 py-3">
                    {c.batchId?._id && (
                      <button
                        onClick={() => verifyBatchHash(c.batchId!._id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 rounded hover:bg-emerald-100"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" /> Verify Hash
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <div className="px-5 py-3.5 border-b border-slate-200 font-semibold text-sm text-slate-900">
            Tamper-Evident Credit Transaction History
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Tx Code</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {transactions.map((t) => (
                <tr key={t._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs">{t.transactionCode}</td>
                  <td className="px-4 py-3 font-semibold text-xs text-emerald-800">{t.action}</td>
                  <td className="px-4 py-3 font-medium">{t.quantity}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{t.ledgerMode}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{t.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
