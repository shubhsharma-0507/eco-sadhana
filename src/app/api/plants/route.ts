import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { Plant, GatewayDevice, AuditLog } from '@/models';
import { calculatePlantTrustScore } from '@/lib/engines/trustScoreEngine';

const CreatePlantSchema = z.object({
  name: z.string().min(2).max(150),
  location: z.object({
    city: z.string().min(2),
    state: z.string().min(2),
    address: z.string().min(4),
  }),
  recyclerCategory: z.enum(['LARGE_INDUSTRIAL', 'SMALL_MSME']),
  verificationType: z.enum(['IOT_ENABLED', 'DOCUMENT_FIRST']),
  materialTypes: z.array(z.string().min(1)).min(1),
  declaredCapacityKgPerDay: z.number().positive(),
  cpcbRegistrationNo: z.string().min(3),
  spcbRegistrationNo: z.string().optional(),
  ctoStatus: z.enum(['VALID', 'EXPIRED', 'PENDING']).default('PENDING'),
  ctoValidUntil: z.string(),
});

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const query = session.role === 'RECYCLER' ? { ownerId: session.userId } : {};
    const plants = await Plant.find(query).sort({ createdAt: -1 }).lean();

    return NextResponse.json({ plants });
  } catch (error) {
    console.error('GET /api/plants error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (session.role !== 'RECYCLER' && session.role !== 'AUDITOR') {
      return NextResponse.json({ error: 'Forbidden: Only recyclers or auditors can register plants' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = CreatePlantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid plant payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await connectDB();

    const plantCode = `PLT-${Date.now().toString().slice(-6)}`;
    const plant = await Plant.create({
      ...parsed.data,
      plantCode,
      ownerId: session.userId,
      ownerName: session.name,
      ctoValidUntil: new Date(parsed.data.ctoValidUntil),
      registrationStatus: 'PENDING_REVIEW', // Never auto-verify on registration
      isDemo: false,
    });

    let provisionedGateway: { deviceId: string; apiKey: string } | null = null;
    if (plant.verificationType === 'IOT_ENABLED') {
      const rawApiKey = `eco_gw_${crypto.randomBytes(16).toString('hex')}`;
      const apiKeyHash = crypto.createHash('sha256').update(rawApiKey).digest('hex');
      const deviceId = `MFM384-GW-${plantCode}`;
      await GatewayDevice.create({
        deviceId,
        plantId: plant._id,
        meterModel: 'Selec MFM384',
        protocol: 'MODBUS_RTU_RS485',
        apiKeyHash,
        apiKeyPrefix: rawApiKey.slice(0, 14),
        status: 'OFFLINE',
        isSimulated: false,
      });
      provisionedGateway = { deviceId, apiKey: rawApiKey };
    }

    await calculatePlantTrustScore(plant._id.toString());

    await AuditLog.create({
      actorId: session.userId,
      actorRole: session.role,
      action: 'PLANT_REGISTERED',
      entityType: 'Plant',
      entityId: plant._id.toString(),
      summary: `Registered ${plant.recyclerCategory} plant "${plant.name}" (${plant.verificationType})`,
      isDemo: false,
    });

    const updatedPlant = await Plant.findById(plant._id).lean();
    return NextResponse.json({ plant: updatedPlant, provisionedGateway }, { status: 201 });
  } catch (error) {
    console.error('POST /api/plants error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
