import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { ComplianceDocument, Plant } from '@/models';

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
    }

    const documents = await ComplianceDocument.find(query)
      .sort({ createdAt: -1 })
      .populate('plantId', 'name plantCode')
      .populate('batchId', 'batchCode')
      .lean();

    return NextResponse.json({ documents });
  } catch (error) {
    console.error('GET /api/documents error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
