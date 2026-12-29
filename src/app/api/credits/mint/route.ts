import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { VerificationBatch, Plant, Anomaly, EprCredit, CreditTransaction, AuditLog } from '@/models';
import { computeSha256, getLedgerMode } from '@/lib/engines/hashLedger';

const MintSchema = z.object({
  batchId: z.string().min(1),
});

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
    const parsed = MintSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'batchId is required' }, { status: 400 });
    }

    await connectDB();

    const batch = await VerificationBatch.findById(parsed.data.batchId);
    if (!batch) {
      return NextResponse.json({ error: 'Batch not found' }, { status: 404 });
    }
    if (batch.verificationStatus !== 'VERIFIED') {
      return NextResponse.json(
        { error: 'Credits can only be generated for VERIFIED batches' },
        { status: 400 }
      );
    }

    const blockingAnomaly = await Anomaly.findOne({
      batchId: batch._id,
      severity: 'CRITICAL',
      reviewStatus: 'OPEN',
    });
    if (blockingAnomaly) {
      return NextResponse.json(
        { error: 'Credit generation blocked due to open CRITICAL anomaly on this batch' },
        { status: 409 }
      );
    }

    const existingCredit = await EprCredit.findOne({ batchId: batch._id });
    if (existingCredit) {
      return NextResponse.json(
        { error: 'Platform-Verified Digital Credits already generated for this batch' },
        { status: 409 }
      );
    }

    const plant = await Plant.findById(batch.plantId);
    if (!plant) {
      return NextResponse.json({ error: 'Plant not found' }, { status: 404 });
    }

    // Server-side rule: 1 Tonne (1000 kg) Verified Net Recycled Output = 1 Platform Digital Credit
    const totalCredits = Number((batch.outputWeightKg / 1000).toFixed(2));
    if (totalCredits <= 0) {
      return NextResponse.json({ error: 'Output weight too low to mint credits' }, { status: 400 });
    }

    const creditCode = `ECO-CR-${Date.now().toString().slice(-6)}`;
    const txCode = `TX-MINT-${Date.now().toString().slice(-6)}`;
    const verificationHash = batch.verificationHash || computeSha256(`${batch.batchCode}:${totalCredits}`);

    const credit = await EprCredit.create({
      creditCode,
      batchId: batch._id,
      plantId: plant._id,
      recyclerUserId: plant.ownerId,
      currentOwnerId: plant.ownerId,
      currentOwnerRole: 'RECYCLER',
      materialCategory: batch.materialCategory,
      totalCredits,
      availableCredits: totalCredits,
      allocatedCredits: 0,
      retiredCredits: 0,
      status: 'AVAILABLE',
      verificationHash,
      isDemo: batch.isDemo,
    });

    await CreditTransaction.create({
      transactionCode: txCode,
      creditId: credit._id,
      action: 'MINT',
      toUserId: plant.ownerId,
      quantity: totalCredits,
      notes: `Minted ${totalCredits} Platform-Verified Digital Credits from batch ${batch.batchCode}`,
      txHash: computeSha256(`${txCode}:${creditCode}:${totalCredits}`),
      ledgerMode: getLedgerMode(),
      isDemo: batch.isDemo,
    });

    await AuditLog.create({
      actorId: session.userId,
      actorRole: session.role,
      action: 'CREDITS_MINTED',
      entityType: 'EprCredit',
      entityId: credit._id.toString(),
      summary: `Minted ${totalCredits} Platform-Verified Digital Credits (${creditCode}) for batch ${batch.batchCode}`,
      recordHash: verificationHash,
      isDemo: batch.isDemo,
    });

    return NextResponse.json({ credit }, { status: 201 });
  } catch (error) {
    console.error('POST /api/credits/mint error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
