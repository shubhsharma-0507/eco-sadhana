'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { Factory, Plus, Cpu, FileText } from 'lucide-react';

interface PlantItem {
  _id: string;
  plantCode: string;
  name: string;
  location: { city: string; state: string; address: string };
  recyclerCategory: 'LARGE_INDUSTRIAL' | 'SMALL_MSME';
  verificationType: 'IOT_ENABLED' | 'DOCUMENT_FIRST';
  materialTypes: string[];
  declaredCapacityKgPerDay: number;
  cpcbRegistrationNo: string;
  ctoStatus: string;
  registrationStatus: string;
  latestTrustScore: number;
  riskCategory: string;
}

export default function PlantsPage() {
  const [plants, setPlants] = useState<PlantItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');

  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [address, setAddress] = useState('');
  const [recyclerCategory, setRecyclerCategory] = useState<'LARGE_INDUSTRIAL' | 'SMALL_MSME'>('LARGE_INDUSTRIAL');
  const [verificationType, setVerificationType] = useState<'IOT_ENABLED' | 'DOCUMENT_FIRST'>('IOT_ENABLED');
  const [capacity, setCapacity] = useState('10000');
  const [cpcbNo, setCpcbNo] = useState('');
  const [ctoValidUntil, setCtoValidUntil] = useState('2027-12-31');

  async function loadPlants() {
    const res = await fetch('/api/plants');
    const data = await res.json();
    setPlants(data.plants || []);
    setLoading(false);
  }

  useEffect(() => {
    loadPlants();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    const res = await fetch('/api/plants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        location: { city, state, address },
        recyclerCategory,
        verificationType,
        materialTypes: ['PET', 'HDPE'],
        declaredCapacityKgPerDay: Number(capacity),
        cpcbRegistrationNo: cpcbNo,
        ctoStatus: 'PENDING',
        ctoValidUntil,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage(
        data.provisionedGateway
          ? `Plant registered (PENDING_REVIEW). Gateway ID: ${data.provisionedGateway.deviceId} | API Key: ${data.provisionedGateway.apiKey}`
          : 'Plant registered with PENDING_REVIEW status.'
      );
      setShowForm(false);
      loadPlants();
    } else {
      setMessage(data.error || 'Failed to register plant');
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Recycler Plants</h1>
            <p className="text-sm text-slate-600">
              Manage IoT-enabled industrial facilities and document-first MSME recyclers.
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800"
          >
            <Plus className="w-4 h-4" />
            Register Plant
          </button>
        </div>

        {message && (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
            {message}
          </div>
        )}

        {showForm && (
          <form onSubmit={handleCreate} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
            <h2 className="font-semibold text-slate-900">Register New Recycling Facility</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="Facility Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                required
                placeholder="CPCB Registration No"
                value={cpcbNo}
                onChange={(e) => setCpcbNo(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                required
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                required
                placeholder="State"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                required
                placeholder="Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm sm:col-span-2"
              />
              <select
                value={recyclerCategory}
                onChange={(e) => setRecyclerCategory(e.target.value as 'LARGE_INDUSTRIAL' | 'SMALL_MSME')}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="LARGE_INDUSTRIAL">Large / Industrial Facility</option>
                <option value="SMALL_MSME">Small / MSME Recycler</option>
              </select>
              <select
                value={verificationType}
                onChange={(e) => setVerificationType(e.target.value as 'IOT_ENABLED' | 'DOCUMENT_FIRST')}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="IOT_ENABLED">IoT-Enabled (Selec MFM384)</option>
                <option value="DOCUMENT_FIRST">Document-First (MSME)</option>
              </select>
              <input
                type="number"
                required
                placeholder="Declared Capacity (kg/day)"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="date"
                required
                value={ctoValidUntil}
                onChange={(e) => setCtoValidUntil(e.target.value)}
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
                Submit Registration
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="text-sm text-slate-500">Loading plants...</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {plants.map((p) => (
              <div key={p._id} className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Factory className="w-5 h-5 text-emerald-700 shrink-0" />
                    <div>
                      <div className="font-semibold text-slate-900">{p.name}</div>
                      <div className="text-xs text-slate-500">
                        {p.plantCode} • {p.location.city}, {p.location.state}
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Trust: {p.latestTrustScore}/100
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                    {p.verificationType === 'IOT_ENABLED' ? (
                      <>
                        <Cpu className="w-3 h-3 text-emerald-700" /> IoT-Enabled (MFM384)
                      </>
                    ) : (
                      <>
                        <FileText className="w-3 h-3 text-amber-600" /> Document-First MSME
                      </>
                    )}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    CTO: {p.ctoStatus}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    Status: {p.registrationStatus}
                  </span>
                </div>

                <div className="text-xs text-slate-600 pt-2 border-t border-slate-100 flex justify-between">
                  <span>Capacity: {p.declaredCapacityKgPerDay.toLocaleString()} kg/day</span>
                  <span>CPCB: {p.cpcbRegistrationNo}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
