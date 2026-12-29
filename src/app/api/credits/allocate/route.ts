import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { EprCredit, CreditTransaction, Producer } from '@/models';
import { computeSha256, getLedgerMode } from '@/lib/engines/hashLedger';

const AllocateSchema = z.object({
  creditId: z.string().min(1),
  quantity: z.number().positive(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== 'PRODUCER') {
      return NextResponse.json({ error: 'Forbidden: Only producers can allocate credits' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = AllocateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid allocation payload' }, { status: 400 });
    }

    await connectDB();

    const credit = await EprCredit.findOneAndUpdate(
      {
        _id: parsed.data.creditId,
        currentOwnerId: session.userId,
        availableCredits: { $gte: parsed.data.quantity },
      },
      {
        $inc: { availableCredits: -parsed.data.quantity, allocatedCredits: parsed.data.quantity },
      },
      { new: true }
    );

    if (!credit) {
      return NextResponse.json({ error: 'Insufficient balance or unauthorized' }, { status: 409 });
    }

    await Producer.findOneAndUpdate(
      { userId: session.userId },
      { $inc: { fulfilledCredits: parsed.data.quantity } }
    );

    const txCode = `TX-ALC-${Date.now().toString().slice(-6)}`;
    const tx = await CreditTransaction.create({
      transactionCode: txCode,
      creditId: credit._id,
      action: 'ALLOCATE',
      fromUserId: session.userId,
      toUserId: session.userId,
      quantity: parsed.data.quantity,
      notes: `Allocated ${parsed.data.quantity} credits toward EPR target`,
      txHash: computeSha256(`${txCode}:${credit.creditCode}:${parsed.data.quantity}`),
      ledgerMode: getLedgerMode(),
      isDemo: credit.isDemo,
    });

    return NextResponse.json({ credit, transaction: tx });
  } catch (error) {
    console.error('POST /api/credits/allocate error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
