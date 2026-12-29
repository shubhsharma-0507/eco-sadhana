import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { EprCredit, CreditTransaction, Producer, User, AuditLog } from '@/models';
import { computeSha256, getLedgerMode } from '@/lib/engines/hashLedger';

const TransferSchema = z.object({
  creditId: z.string().min(1),
  quantity: z.number().positive(),
  toProducerUserId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = TransferSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid transfer payload' }, { status: 400 });
    }

    await connectDB();

    const targetUserId =
      session.role === 'PRODUCER' ? session.userId : parsed.data.toProducerUserId;

    if (!targetUserId) {
      return NextResponse.json({ error: 'Target producer user ID is required' }, { status: 400 });
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser || targetUser.role !== 'PRODUCER') {
      return NextResponse.json({ error: 'Target user must be a registered Producer/Brand' }, { status: 400 });
    }

    // Atomic balance check & decrement
    const credit = await EprCredit.findOneAndUpdate(
      {
        _id: parsed.data.creditId,
        availableCredits: { $gte: parsed.data.quantity },
      },
      {
        $inc: { availableCredits: -parsed.data.quantity, allocatedCredits: parsed.data.quantity },
      },
      { new: true }
    );

    if (!credit) {
      return NextResponse.json(
        { error: 'Insufficient available credit balance or credit not found' },
        { status: 409 }
      );
    }

    credit.currentOwnerId = targetUser._id;
    credit.currentOwnerRole = 'PRODUCER';
    credit.status = credit.availableCredits === 0 ? 'ALLOCATED' : 'PARTIALLY_ALLOCATED';
    await credit.save();

    await Producer.findOneAndUpdate(
      { userId: targetUser._id },
      { $inc: { fulfilledCredits: parsed.data.quantity } }
    );

    const txCode = `TX-TRF-${Date.now().toString().slice(-6)}`;
    const tx = await CreditTransaction.create({
      transactionCode: txCode,
      creditId: credit._id,
      action: 'TRANSFER',
      fromUserId: credit.recyclerUserId,
      toUserId: targetUser._id,
      quantity: parsed.data.quantity,
      notes: `Transferred ${parsed.data.quantity} credits to ${targetUser.organizationName || targetUser.name}`,
      txHash: computeSha256(`${txCode}:${credit.creditCode}:${parsed.data.quantity}:${targetUser._id}`),
      ledgerMode: getLedgerMode(),
      isDemo: credit.isDemo,
    });

    await AuditLog.create({
      actorId: session.userId,
      actorRole: session.role,
      action: 'CREDITS_TRANSFERRED',
      entityType: 'EprCredit',
      entityId: credit._id.toString(),
      summary: `Transferred ${parsed.data.quantity} credits (${credit.creditCode}) to ${targetUser.name}`,
      recordHash: tx.txHash,
      isDemo: credit.isDemo,
    });

    return NextResponse.json({ credit, transaction: tx });
  } catch (error) {
    console.error('POST /api/credits/transfer error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
