import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { Anomaly, Plant } from '@/models';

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

    const anomalies = await Anomaly.find(query)
      .sort({ detectedAt: -1 })
      .populate('plantId', 'name plantCode verificationType')
      .populate('batchId', 'batchCode')
      .lean();

    return NextResponse.json({ anomalies });
  } catch (error) {
    console.error('GET /api/anomalies error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
