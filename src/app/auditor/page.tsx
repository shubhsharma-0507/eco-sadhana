'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { ClipboardCheck, Download } from 'lucide-react';

interface AuditItem {
  _id: string;
  action: string;
  actorRole: string;
  entityType: string;
  summary: string;
  recordHash?: string;
  createdAt: string;
}

export default function AuditorDashboardPage() {
  const [audits, setAudits] = useState<AuditItem[]>([]);

  useEffect(() => {
    fetch('/api/audits')
      .then((res) => res.json())
      .then((d) => setAudits(d.audits || []));
  }, []);

  function exportJson() {
    const blob = new Blob([JSON.stringify(audits, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecosadhana-audit-report-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Auditor / Regulator Dashboard</h1>
            <p className="text-sm text-slate-600">
              Centralized tamper-evident audit trail, inspection prioritization, and exportable reports.
            </p>
          </div>
          <button
            onClick={exportJson}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800"
          >
            <Download className="w-4 h-4" />
            Export Audit Report (JSON)
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <div className="px-5 py-3.5 border-b border-slate-200 font-semibold text-sm text-slate-900 flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-emerald-700" />
            <span>System Audit Log ({audits.length} records)</span>
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {audits.map((a) => (
                <tr key={a._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {new Date(a.createdAt).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-emerald-800">{a.actorRole}</td>
                  <td className="px-4 py-3 font-mono text-xs">{a.action}</td>
                  <td className="px-4 py-3 text-xs text-slate-700">{a.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
