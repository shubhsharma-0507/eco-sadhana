import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { Plant, VerificationBatch, WeighbridgeRecord, AuditLog } from '@/models';
import { runBatchVerification } from '@/lib/engines/verificationEngine';

const CreateBatchSchema = z.object({
  plantId: z.string().min(1),
  materialCategory: z.string().min(2),
  inputWeightKg: z.number().positive(),
  outputWeightKg: z.number().min(0),
  residueWeightKg: z.number().min(0),
  processingLossKg: z.number().min(0),
  vehicleRef: z.string().min(3),
  transactionRef: z.string().min(3),
  inboundTimestamp: z.string(),
  outboundTimestamp: z.string(),
  energyConsumedKwh: z.number().min(0).default(0),
  machineRuntimeHours: z.number().min(0).default(0),
  autoVerify: z.boolean().default(true),
});

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    let query: Record<string, unknown> = {};
    if (session.role === 'RECYCLER') {
      const ownedPlants = await Plant.find({ ownerId: session.userId }).select('_id').lean();
      query = { plantId: { $in: ownedPlants.map((p) => p._id) } };
    } else if (session.role === 'PRODUCER') {
      query = { verificationStatus: 'VERIFIED' };
    }

    const batches = await VerificationBatch.find(query)
      .sort({ createdAt: -1 })
      .populate('plantId', 'name plantCode verificationType recyclerCategory location')
      .lean();

    return NextResponse.json({ batches });
  } catch (error) {
    console.error('GET /api/batches error:', error);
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
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = CreateBatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid batch payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await connectDB();

    const plant = await Plant.findById(parsed.data.plantId);
    if (!plant) {
      return NextResponse.json({ error: 'Plant not found' }, { status: 404 });
    }
    if (session.role === 'RECYCLER' && plant.ownerId.toString() !== session.userId) {
      return NextResponse.json({ error: 'Forbidden: Not your plant' }, { status: 403 });
    }

    const batchCode = `BCH-${Date.now().toString().slice(-6)}`;

    const batch = await VerificationBatch.create({
      batchCode,
      plantId: plant._id,
      materialCategory: parsed.data.materialCategory,
      inputWeightKg: parsed.data.inputWeightKg,
      outputWeightKg: parsed.data.outputWeightKg,
      residueWeightKg: parsed.data.residueWeightKg,
      processingLossKg: parsed.data.processingLossKg,
      vehicleRef: parsed.data.vehicleRef,
      transactionRef: parsed.data.transactionRef,
      inboundTimestamp: new Date(parsed.data.inboundTimestamp),
      outboundTimestamp: new Date(parsed.data.outboundTimestamp),
      energyConsumedKwh: parsed.data.energyConsumedKwh,
      machineRuntimeHours: parsed.data.machineRuntimeHours,
      verificationMode: plant.verificationType,
      verificationStatus: 'PENDING',
      isDemo: false,
    });

    await WeighbridgeRecord.create({
      plantId: plant._id,
      batchCode,
      vehicleNumber: parsed.data.vehicleRef,
      transactionRef: parsed.data.transactionRef,
      grossWeightKg: parsed.data.inputWeightKg + 4500,
      tareWeightKg: 4500,
      netWeightKg: parsed.data.inputWeightKg,
      direction: 'INBOUND',
      recordedAt: new Date(parsed.data.inboundTimestamp),
      isSimulated: false,
    });

    let verificationResult = null;
    if (parsed.data.autoVerify) {
      verificationResult = await runBatchVerification(batch._id.toString());
    }

    await AuditLog.create({
      actorId: session.userId,
      actorRole: session.role,
      action: 'BATCH_CREATED',
      entityType: 'VerificationBatch',
      entityId: batch._id.toString(),
      summary: `Created batch ${batchCode} (${parsed.data.inputWeightKg} kg input -> ${parsed.data.outputWeightKg} kg output)`,
      isDemo: false,
    });

    const updatedBatch = await VerificationBatch.findById(batch._id)
      .populate('plantId', 'name plantCode verificationType')
      .lean();

    return NextResponse.json({ batch: updatedBatch, verificationResult }, { status: 201 });
  } catch (error) {
    console.error('POST /api/batches error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
