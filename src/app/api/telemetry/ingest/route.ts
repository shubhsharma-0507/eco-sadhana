import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { GatewayDevice, Plant, TelemetryReading } from '@/models';

const IngestSchema = z.object({
  plantId: z.string().optional(),
  deviceId: z.string().min(3),
  timestamp: z.string().optional(),
  voltageAvgV: z.number().min(0).max(1000),
  currentAvgA: z.number().min(0).max(5000),
  activePowerKw: z.number().min(0).max(5000),
  cumulativeEnergyKwh: z.number().min(0),
  powerFactor: z.number().min(0).max(1),
  frequencyHz: z.number().min(45).max(55).default(50),
  machineRuntimeHours: z.number().min(0),
  machineState: z.enum(['RUNNING', 'IDLE', 'OFFLINE']).default('RUNNING'),
  isSimulated: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = IngestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid MFM384 telemetry payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await connectDB();

    const apiKey = req.headers.get('x-api-key');
    const session = await getSessionUser();

    let gateway = await GatewayDevice.findOne({ deviceId: parsed.data.deviceId });

    if (apiKey) {
      // Gateway API-key authentication
      const keyHash = crypto.createHash('sha256').update(apiKey).digest('hex');
      if (!gateway || gateway.apiKeyHash !== keyHash) {
        return NextResponse.json({ error: 'Invalid deviceId or API key' }, { status: 401 });
      }
    } else if (session) {
      // Authenticated simulator submission
      if (!gateway && parsed.data.plantId) {
        const plant = await Plant.findById(parsed.data.plantId);
        if (!plant) {
          return NextResponse.json({ error: 'Plant not found' }, { status: 404 });
        }
        gateway = await GatewayDevice.findOne({ plantId: plant._id });
      }
      if (!gateway) {
        return NextResponse.json({ error: 'Gateway device not found for plant' }, { status: 404 });
      }
    } else {
      return NextResponse.json({ error: 'Unauthorized: Provide x-api-key or valid session' }, { status: 401 });
    }

    const readingTime = parsed.data.timestamp ? new Date(parsed.data.timestamp) : new Date();
    const ageMs = Date.now() - readingTime.getTime();
    let qualityStatus: 'VALID' | 'DUPLICATE' | 'STALE' | 'MISSING_FIELDS' = 'VALID';

    if (ageMs > 1000 * 60 * 60 * 24) {
      qualityStatus = 'STALE';
    } else {
      const duplicate = await TelemetryReading.findOne({
        deviceId: gateway.deviceId,
        timestamp: readingTime,
      });
      if (duplicate) {
        qualityStatus = 'DUPLICATE';
      }
    }

    const reading = await TelemetryReading.create({
      plantId: gateway.plantId,
      deviceId: gateway.deviceId,
      meterModel: gateway.meterModel,
      timestamp: readingTime,
      voltageAvgV: parsed.data.voltageAvgV,
      currentAvgA: parsed.data.currentAvgA,
      activePowerKw: parsed.data.activePowerKw,
      cumulativeEnergyKwh: parsed.data.cumulativeEnergyKwh,
      powerFactor: parsed.data.powerFactor,
      frequencyHz: parsed.data.frequencyHz,
      machineRuntimeHours: parsed.data.machineRuntimeHours,
      machineState: parsed.data.machineState,
      qualityStatus,
      isSimulated: parsed.data.isSimulated || !apiKey,
    });

    gateway.lastHeartbeatAt = new Date();
    gateway.status = parsed.data.machineState === 'OFFLINE' ? 'OFFLINE' : 'ONLINE';
    await gateway.save();

    return NextResponse.json({ reading, gatewayStatus: gateway.status }, { status: 201 });
  } catch (error) {
    console.error('POST /api/telemetry/ingest error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
