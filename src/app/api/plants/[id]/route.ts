import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { Plant, GatewayDevice, AuditLog } from '@/models';
import { calculatePlantTrustScore } from '@/lib/engines/trustScoreEngine';

const UpdatePlantSchema = z.object({
  registrationStatus: z.enum(['PENDING_REVIEW', 'PARTIALLY_VERIFIED', 'VERIFIED', 'SUSPENDED']).optional(),
  ctoStatus: z.enum(['VALID', 'EXPIRED', 'PENDING']).optional(),
  declaredCapacityKgPerDay: z.number().positive().optional(),
  verificationType: z.enum(['IOT_ENABLED', 'DOCUMENT_FIRST']).optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    await connectDB();

    const plant = await Plant.findById(id).lean();
    if (!plant) {
      return NextResponse.json({ error: 'Plant not found' }, { status: 404 });
    }

    if (session.role === 'RECYCLER' && plant.ownerId.toString() !== session.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const gateway = await GatewayDevice.findOne({ plantId: plant._id }).select('-apiKeyHash').lean();

    return NextResponse.json({ plant, gateway });
  } catch (error) {
    console.error('GET /api/plants/[id] error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const parsed = UpdatePlantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid update payload' }, { status: 400 });
    }

    await connectDB();
    const plant = await Plant.findById(id);
    if (!plant) {
      return NextResponse.json({ error: 'Plant not found' }, { status: 404 });
    }

    // Only auditors can change registrationStatus or ctoStatus
    if ((parsed.data.registrationStatus || parsed.data.ctoStatus) && session.role !== 'AUDITOR') {
      return NextResponse.json({ error: 'Forbidden: Only auditors can update compliance status' }, { status: 403 });
    }
    if (session.role === 'RECYCLER' && plant.ownerId.toString() !== session.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    Object.assign(plant, parsed.data);
    await plant.save();

    await calculatePlantTrustScore(plant._id.toString());

    await AuditLog.create({
      actorId: session.userId,
      actorRole: session.role,
      action: 'PLANT_UPDATED',
      entityType: 'Plant',
      entityId: plant._id.toString(),
      summary: `Updated plant ${plant.name} (${Object.keys(parsed.data).join(', ')})`,
      isDemo: plant.isDemo,
    });

    return NextResponse.json({ plant });
  } catch (error) {
    console.error('PATCH /api/plants/[id] error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
