import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { EprCredit, CreditTransaction, Producer, AuditLog } from '@/models';
import { computeSha256, getLedgerMode } from '@/lib/engines/hashLedger';

const RetireSchema = z.object({
  creditId: z.string().min(1),
  quantity: z.number().positive(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== 'PRODUCER') {
      return NextResponse.json({ error: 'Forbidden: Only producers can retire credits' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = RetireSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid retire payload' }, { status: 400 });
    }

    await connectDB();

    const credit = await EprCredit.findOneAndUpdate(
      {
        _id: parsed.data.creditId,
        currentOwnerId: session.userId,
        allocatedCredits: { $gte: parsed.data.quantity },
      },
      {
        $inc: { allocatedCredits: -parsed.data.quantity, retiredCredits: parsed.data.quantity },
      },
      { new: true }
    );

    if (!credit) {
      return NextResponse.json({ error: 'Insufficient allocated credits to retire' }, { status: 409 });
    }

    if (credit.availableCredits === 0 && credit.allocatedCredits === 0) {
      credit.status = 'RETIRED';
      await credit.save();
    }

    await Producer.findOneAndUpdate(
      { userId: session.userId },
      { $inc: { retiredCredits: parsed.data.quantity } }
    );

    const txCode = `TX-RET-${Date.now().toString().slice(-6)}`;
    const tx = await CreditTransaction.create({
      transactionCode: txCode,
      creditId: credit._id,
      action: 'RETIRE',
      fromUserId: session.userId,
      quantity: parsed.data.quantity,
      notes: `Retired ${parsed.data.quantity} Platform-Verified Digital Credits`,
      txHash: computeSha256(`${txCode}:${credit.creditCode}:${parsed.data.quantity}`),
      ledgerMode: getLedgerMode(),
      isDemo: credit.isDemo,
    });

    await AuditLog.create({
      actorId: session.userId,
      actorRole: session.role,
      action: 'CREDITS_RETIRED',
      entityType: 'EprCredit',
      entityId: credit._id.toString(),
      summary: `Producer retired ${parsed.data.quantity} credits (${credit.creditCode})`,
      recordHash: tx.txHash,
      isDemo: credit.isDemo,
    });

    return NextResponse.json({ credit, transaction: tx });
  } catch (error) {
    console.error('POST /api/credits/retire error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
