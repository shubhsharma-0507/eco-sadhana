'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { FileCheck2, Upload } from 'lucide-react';

interface DocItem {
  _id: string;
  plantId: { _id: string; name: string; plantCode: string };
  documentType: string;
  referenceNumber: string;
  fileName: string;
  status: string;
  verificationMethod: string;
  issueDate: string;
  expiryDate?: string;
}

export default function DocumentsPage() {
  const [docs, setDocs] = useState<DocItem[]>([]);
  const [plants, setPlants] = useState<Array<{ _id: string; name: string }>>([]);
  const [plantId, setPlantId] = useState('');
  const [documentType, setDocumentType] = useState('GST_INVOICE');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [fileName, setFileName] = useState('invoice_sample.pdf');
  const [message, setMessage] = useState('');

  async function loadData() {
    const [dRes, pRes] = await Promise.all([fetch('/api/documents'), fetch('/api/plants')]);
    const dData = await dRes.json();
    const pData = await pRes.json();
    setDocs(dData.documents || []);
    setPlants(pData.plants || []);
    if (pData.plants?.length > 0 && !plantId) setPlantId(pData.plants[0]._id);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    const res = await fetch('/api/documents/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        plantId,
        documentType,
        referenceNumber,
        fileName,
        fileSizeBytes: 124000,
        mimeType: 'application/pdf',
        issueDate: new Date().toISOString(),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage(
        data.duplicateDetected
          ? 'Document uploaded, but DUPLICATE reference number was flagged for review!'
          : 'Document uploaded with PENDING status.'
      );
      setReferenceNumber('');
      loadData();
    } else {
      setMessage(data.error || 'Upload failed');
    }
  }

  async function handleReview(id: string, status: 'VERIFIED' | 'REJECTED') {
    const res = await fetch(`/api/documents/${id}/review`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) loadData();
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Document & Regulatory Verification</h1>
          <p className="text-sm text-slate-600">
            GST Invoices, E-Way Bills, and CPCB/SPCB CTO certificates (document-backed verification; no
            unofficial government API scraping).
          </p>
        </div>

        <form onSubmit={handleUpload} className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 font-semibold text-slate-900 text-sm">
            <Upload className="w-4 h-4 text-emerald-700" />
            <span>Upload Compliance Document</span>
          </div>
          <div className="grid sm:grid-cols-4 gap-3">
            <select
              value={plantId}
              onChange={(e) => setPlantId(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              {plants.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="GST_INVOICE">GST Invoice</option>
              <option value="EWAY_BILL">E-Way Bill</option>
              <option value="CTO_CERTIFICATE">CTO Certificate</option>
              <option value="CPCB_REGISTRATION">CPCB Registration</option>
            </select>
            <input
              required
              placeholder="Reference No (e.g. INV-2026-01)"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800"
            >
              Upload Document
            </button>
          </div>
          {message && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
              {message}
            </div>
          )}
        </form>

        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Document</th>
                <th className="px-4 py-3">Plant</th>
                <th className="px-4 py-3">Reference No</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Auditor Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {docs.map((d) => (
                <tr key={d._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4 text-emerald-700" />
                    <div>
                      <div className="font-medium text-slate-900">{d.documentType}</div>
                      <div className="text-xs text-slate-500">{d.fileName}</div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs">{d.plantId?.name}</td>
                  <td className="px-4 py-3 font-mono text-xs">{d.referenceNumber}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        d.status === 'VERIFIED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : d.status === 'EXPIRED' || d.status === 'REJECTED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {d.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{d.verificationMethod}</td>
                  <td className="px-4 py-3 space-x-2">
                    <button
                      onClick={() => handleReview(d._id, 'VERIFIED')}
                      className="px-2 py-1 text-xs bg-emerald-50 text-emerald-800 rounded hover:bg-emerald-100"
                    >
                      Verify
                    </button>
                    <button
                      onClick={() => handleReview(d._id, 'REJECTED')}
                      className="px-2 py-1 text-xs bg-red-50 text-red-700 rounded hover:bg-red-100"
                    >
                      Reject
                    </button>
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
