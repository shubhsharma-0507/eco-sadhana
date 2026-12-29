import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { Anomaly, AuditLog } from '@/models';
import { calculatePlantTrustScore } from '@/lib/engines/trustScoreEngine';

const UpdateAnomalySchema = z.object({
  reviewStatus: z.enum(['OPEN', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED']),
  reviewNotes: z.string().max(500).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== 'AUDITOR') {
      return NextResponse.json({ error: 'Forbidden: Only auditors can review anomalies' }, { status: 403 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const parsed = UpdateAnomalySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid anomaly update payload' }, { status: 400 });
    }

    await connectDB();
    const anomaly = await Anomaly.findById(id);
    if (!anomaly) {
      return NextResponse.json({ error: 'Anomaly not found' }, { status: 404 });
    }

    anomaly.reviewStatus = parsed.data.reviewStatus;
    anomaly.reviewNotes = parsed.data.reviewNotes;
    anomaly.reviewedBy = session.userId as unknown as typeof anomaly.reviewedBy;
    await anomaly.save();

    await calculatePlantTrustScore(anomaly.plantId.toString());

    await AuditLog.create({
      actorId: session.userId,
      actorRole: session.role,
      action: 'ANOMALY_REVIEWED',
      entityType: 'Anomaly',
      entityId: anomaly._id.toString(),
      summary: `Auditor marked anomaly ${anomaly.code} as ${anomaly.reviewStatus}`,
      isDemo: anomaly.isDemo,
    });

    return NextResponse.json({ anomaly });
  } catch (error) {
    console.error('PATCH /api/anomalies/[id] error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
