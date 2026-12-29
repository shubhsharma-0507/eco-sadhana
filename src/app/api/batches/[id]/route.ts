import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { VerificationBatch, Anomaly, ComplianceDocument } from '@/models';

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

    const batch = await VerificationBatch.findById(id)
      .populate('plantId', 'name plantCode verificationType location cpcbRegistrationNo')
      .lean();
    if (!batch) {
      return NextResponse.json({ error: 'Batch not found' }, { status: 404 });
    }

    const anomalies = await Anomaly.find({ batchId: batch._id }).lean();
    const documents = await ComplianceDocument.find({ batchId: batch._id }).lean();

    return NextResponse.json({ batch, anomalies, documents });
  } catch (error) {
    console.error('GET /api/batches/[id] error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
