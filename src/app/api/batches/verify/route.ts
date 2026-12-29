import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { AuditLog } from '@/models';
import { runBatchVerification } from '@/lib/engines/verificationEngine';

const VerifySchema = z.object({
  batchId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = VerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'batchId is required' }, { status: 400 });
    }

    await connectDB();
    const result = await runBatchVerification(parsed.data.batchId);

    await AuditLog.create({
      actorId: session.userId,
      actorRole: session.role,
      action: 'BATCH_VERIFIED',
      entityType: 'VerificationBatch',
      entityId: parsed.data.batchId,
      summary: `Ran verification on batch ${result.batchCode}: ${result.verificationStatus}`,
      recordHash: result.verificationHash,
      isDemo: false,
    });

    return NextResponse.json({ result });
  } catch (error) {
    console.error('POST /api/batches/verify error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
