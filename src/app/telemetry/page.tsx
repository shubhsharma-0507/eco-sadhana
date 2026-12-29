'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { Activity, Send } from 'lucide-react';

interface ReadingItem {
  _id: string;
  deviceId: string;
  plantId: { _id: string; name: string; plantCode: string };
  timestamp: string;
  voltageAvgV: number;
  currentAvgA: number;
  activePowerKw: number;
  cumulativeEnergyKwh: number;
  powerFactor: number;
  machineRuntimeHours: number;
  machineState: string;
  qualityStatus: string;
  isSimulated: boolean;
}

interface GatewayItem {
  _id: string;
  deviceId: string;
  plantId: { _id: string; name: string; plantCode: string };
  meterModel: string;
  status: string;
  lastHeartbeatAt: string;
}

export default function TelemetryPage() {
  const [readings, setReadings] = useState<ReadingItem[]>([]);
  const [gateways, setGateways] = useState<GatewayItem[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [machineState, setMachineState] = useState<'RUNNING' | 'IDLE' | 'OFFLINE'>('RUNNING');
  const [message, setMessage] = useState('');

  async function loadTelemetry() {
    const res = await fetch('/api/telemetry');
    const data = await res.json();
    setReadings(data.readings || []);
    setGateways(data.gateways || []);
    if (data.gateways?.length > 0 && !selectedDeviceId) {
      setSelectedDeviceId(data.gateways[0].deviceId);
    }
  }

  useEffect(() => {
    loadTelemetry();
  }, []);

  async function handleSimulate() {
    if (!selectedDeviceId) return;
    setMessage('');
    const isRunning = machineState === 'RUNNING';
    const payload = {
      deviceId: selectedDeviceId,
      voltageAvgV: isRunning ? 415.2 : 418.0,
      currentAvgA: isRunning ? Number((75 + Math.random() * 15).toFixed(1)) : 2.1,
      activePowerKw: isRunning ? Number((48 + Math.random() * 12).toFixed(2)) : 0.8,
      cumulativeEnergyKwh: Number((14500 + Math.random() * 500).toFixed(1)),
      powerFactor: isRunning ? 0.94 : 0.82,
      frequencyHz: 50.0,
      machineRuntimeHours: Number((1250 + Math.random() * 10).toFixed(1)),
      machineState,
      isSimulated: true,
    };

    const res = await fetch('/api/telemetry/ingest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage(`Simulated MFM384 reading ingested via /api/telemetry/ingest (Gateway: ${data.gatewayStatus})`);
      loadTelemetry();
    } else {
      setMessage(data.error || 'Failed to ingest reading');
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">IoT Telemetry & Selec MFM384 Console</h1>
          <p className="text-sm text-slate-600">
            Pipeline: Selec MFM384 → RS-485 Modbus RTU → Wi-Fi Gateway → /api/telemetry/ingest → MongoDB.
          </p>
        </div>

        {/* Simulator Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <Activity className="w-5 h-5 text-emerald-700" />
              <span>IoT Telemetry Simulator (Simulated Hardware Mode)</span>
            </div>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              No physical MFM384 hardware connected
            </span>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <select
              value={selectedDeviceId}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              {gateways.map((g) => (
                <option key={g._id} value={g.deviceId}>
                  {g.plantId?.name} — {g.deviceId} ({g.status})
                </option>
              ))}
            </select>

            <select
              value={machineState}
              onChange={(e) => setMachineState(e.target.value as 'RUNNING' | 'IDLE' | 'OFFLINE')}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="RUNNING">Machine RUNNING</option>
              <option value="IDLE">Machine IDLE</option>
              <option value="OFFLINE">Machine OFFLINE</option>
            </select>

            <button
              onClick={handleSimulate}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800"
            >
              <Send className="w-4 h-4" />
              Submit Simulated Reading
            </button>
          </div>

          {message && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
              {message}
            </div>
          )}
        </div>

        {/* Readings Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Plant / Device</th>
                <th className="px-4 py-3">V / A</th>
                <th className="px-4 py-3">Active Power</th>
                <th className="px-4 py-3">Cumulative kWh</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">Quality</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {readings.map((r) => (
                <tr key={r._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {new Date(r.timestamp).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900 text-xs">{r.plantId?.name}</div>
                    <div className="text-[11px] text-slate-500">{r.deviceId}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {r.voltageAvgV} V / {r.currentAvgA} A
                  </td>
                  <td className="px-4 py-3 font-semibold text-emerald-700">{r.activePowerKw} kW</td>
                  <td className="px-4 py-3 text-xs">{r.cumulativeEnergyKwh.toLocaleString()} kWh</td>
                  <td className="px-4 py-3 text-xs font-medium">{r.machineState}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-800">
                      {r.qualityStatus} {r.isSimulated ? '(Sim)' : ''}
                    </span>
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
