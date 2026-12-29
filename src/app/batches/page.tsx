'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { Plus, CheckCircle2, AlertTriangle, Coins } from 'lucide-react';

interface BatchItem {
  _id: string;
  batchCode: string;
  plantId: { _id: string; name: string; plantCode: string; verificationType: string };
  materialCategory: string;
  inputWeightKg: number;
  outputWeightKg: number;
  residueWeightKg: number;
  processingLossKg: number;
  massBalanceValid: boolean;
  massBalanceDeltaKg: number;
  recyclingYieldPercent: number;
  verificationMode: string;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'NEEDS_REVIEW' | 'REJECTED';
  verificationHash?: string;
}

interface PlantOption {
  _id: string;
  name: string;
  plantCode: string;
}

export default function BatchesPage() {
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [plants, setPlants] = useState<PlantOption[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');

  const [plantId, setPlantId] = useState('');
  const [materialCategory, setMaterialCategory] = useState('PET Flakes');
  const [inputWeightKg, setInputWeightKg] = useState('5000');
  const [outputWeightKg, setOutputWeightKg] = useState('4200');
  const [residueWeightKg, setResidueWeightKg] = useState('600');
  const [processingLossKg, setProcessingLossKg] = useState('200');
  const [vehicleRef, setVehicleRef] = useState('MH-12-AB-1234');
  const [transactionRef, setTransactionRef] = useState('WB-2026-001');
  const [energyConsumedKwh, setEnergyConsumedKwh] = useState('850');

  async function loadData() {
    const [bRes, pRes] = await Promise.all([fetch('/api/batches'), fetch('/api/plants')]);
    const bData = await bRes.json();
    const pData = await pRes.json();
    setBatches(bData.batches || []);
    setPlants(pData.plants || []);
    if (pData.plants?.length > 0 && !plantId) {
      setPlantId(pData.plants[0]._id);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreateBatch(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    const now = new Date();
    const res = await fetch('/api/batches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        plantId,
        materialCategory,
        inputWeightKg: Number(inputWeightKg),
        outputWeightKg: Number(outputWeightKg),
        residueWeightKg: Number(residueWeightKg),
        processingLossKg: Number(processingLossKg),
        vehicleRef,
        transactionRef,
        inboundTimestamp: new Date(now.getTime() - 3600000 * 4).toISOString(),
        outboundTimestamp: now.toISOString(),
        energyConsumedKwh: Number(energyConsumedKwh),
        machineRuntimeHours: 8,
        autoVerify: true,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage(`Batch ${data.batch.batchCode} created & verified: ${data.batch.verificationStatus}`);
      setShowForm(false);
      loadData();
    } else {
      setMessage(data.error || 'Failed to create batch');
    }
  }

  async function handleMintCredits(batchId: string) {
    setMessage('');
    const res = await fetch('/api/credits/mint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ batchId }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage(`Minted ${data.credit.totalCredits} Platform-Verified Digital Credits (${data.credit.creditCode})`);
    } else {
      setMessage(data.error || 'Could not mint credits');
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Weighbridge & Batch Management</h1>
            <p className="text-sm text-slate-600">
              Mass Balance reconciliation, Recycling Yield, and Platform-Verified Digital Credit minting.
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800"
          >
            <Plus className="w-4 h-4" />
            New Batch
          </button>
        </div>

        {message && (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
            {message}
          </div>
        )}

        {showForm && (
          <form onSubmit={handleCreateBatch} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
            <h2 className="font-semibold text-slate-900">Create Weighbridge Batch</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <select
                value={plantId}
                onChange={(e) => setPlantId(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {plants.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.plantCode})
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="Material Category"
                value={materialCategory}
                onChange={(e) => setMaterialCategory(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                required
                placeholder="Vehicle Ref"
                value={vehicleRef}
                onChange={(e) => setVehicleRef(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="number"
                required
                placeholder="Input Weight (kg)"
                value={inputWeightKg}
                onChange={(e) => setInputWeightKg(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="number"
                required
                placeholder="Output Weight (kg)"
                value={outputWeightKg}
                onChange={(e) => setOutputWeightKg(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="number"
                required
                placeholder="Residue Weight (kg)"
                value={residueWeightKg}
                onChange={(e) => setResidueWeightKg(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="number"
                required
                placeholder="Processing Loss (kg)"
                value={processingLossKg}
                onChange={(e) => setProcessingLossKg(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                required
                placeholder="Weighbridge Tx Ref"
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="number"
                required
                placeholder="Energy Consumed (kWh)"
                value={energyConsumedKwh}
                onChange={(e) => setEnergyConsumedKwh(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800"
              >
                Create & Verify Batch
              </button>
            </div>
          </form>
        )}

        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Batch</th>
                <th className="px-4 py-3">Plant</th>
                <th className="px-4 py-3">Input / Output</th>
                <th className="px-4 py-3">Mass Balance</th>
                <th className="px-4 py-3">Yield</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {batches.map((b) => (
                <tr key={b._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{b.batchCode}</div>
                    <div className="text-xs text-slate-500">{b.materialCategory}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    {b.plantId?.name || 'Plant'}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div>In: {b.inputWeightKg} kg</div>
                    <div className="text-emerald-700 font-medium">Out: {b.outputWeightKg} kg</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {b.massBalanceValid ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Valid (Δ {b.massBalanceDeltaKg} kg)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                        <AlertTriangle className="w-3.5 h-3.5" /> Mismatch (Δ {b.massBalanceDeltaKg} kg)
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-medium">{b.recyclingYieldPercent}%</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        b.verificationStatus === 'VERIFIED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {b.verificationStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {b.verificationStatus === 'VERIFIED' && (
                      <button
                        onClick={() => handleMintCredits(b._id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded text-xs font-semibold hover:bg-emerald-100"
                      >
                        <Coins className="w-3.5 h-3.5" /> Mint Credits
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
