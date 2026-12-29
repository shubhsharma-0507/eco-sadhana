import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { VerificationBatch } from '@/models';
import { verifyBatchIntegrity } from '@/lib/engines/hashLedger';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ batchId: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { batchId } = await context.params;
    await connectDB();

    const batch = await VerificationBatch.findById(batchId)
      .populate('plantId', 'name plantCode')
      .lean();
    if (!batch) {
      return NextResponse.json({ error: 'Batch not found' }, { status: 404 });
    }

    const integrity = verifyBatchIntegrity(
      batch.verificationHash,
      batch.canonicalPayloadSnapshot,
      {
        batchCode: batch.batchCode,
        plantId: batch.plantId.toString(),
        materialCategory: batch.materialCategory,
        inputWeightKg: batch.inputWeightKg,
        outputWeightKg: batch.outputWeightKg,
        residueWeightKg: batch.residueWeightKg,
        processingLossKg: batch.processingLossKg,
        recyclingYieldPercent: batch.recyclingYieldPercent,
        verificationStatus: batch.verificationStatus,
        trustScoreAtVerification: batch.trustScoreAtVerification,
        energyConsumedKwh: batch.energyConsumedKwh,
        machineRuntimeHours: batch.machineRuntimeHours,
        verifiedAt: batch.verifiedAt,
      }
    );

    return NextResponse.json({
      batch,
      integrity,
    });
  } catch (error) {
    console.error('GET /api/verification/[batchId] error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
