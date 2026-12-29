import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { ComplianceDocument, AuditLog } from '@/models';
import { calculatePlantTrustScore } from '@/lib/engines/trustScoreEngine';

const ReviewSchema = z.object({
  status: z.enum(['VERIFIED', 'REJECTED', 'NEEDS_REVIEW', 'EXPIRED']),
  reviewerNotes: z.string().max(500).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (session.role !== 'AUDITOR') {
      return NextResponse.json({ error: 'Forbidden: Only auditors can review documents' }, { status: 403 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const parsed = ReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid review payload' }, { status: 400 });
    }

    await connectDB();
    const doc = await ComplianceDocument.findById(id);
    if (!doc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    doc.status = parsed.data.status;
    doc.verificationMethod = 'MANUAL_REVIEW';
    doc.reviewerId = session.userId as unknown as typeof doc.reviewerId;
    doc.reviewerNotes = parsed.data.reviewerNotes;
    doc.reviewedAt = new Date();
    await doc.save();

    await calculatePlantTrustScore(doc.plantId.toString());

    await AuditLog.create({
      actorId: session.userId,
      actorRole: session.role,
      action: 'DOCUMENT_REVIEWED',
      entityType: 'ComplianceDocument',
      entityId: doc._id.toString(),
      summary: `Auditor marked ${doc.documentType} (${doc.referenceNumber}) as ${doc.status}`,
      isDemo: doc.isDemo,
    });

    return NextResponse.json({ document: doc });
  } catch (error) {
    console.error('PATCH /api/documents/[id]/review error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
