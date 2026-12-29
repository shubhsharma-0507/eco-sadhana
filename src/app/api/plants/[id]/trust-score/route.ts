import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { Plant, PlantTrustScore } from '@/models';
import { calculatePlantTrustScore } from '@/lib/engines/trustScoreEngine';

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

    const plant = await Plant.findById(id).lean();
    if (!plant) {
      return NextResponse.json({ error: 'Plant not found' }, { status: 404 });
    }

    if (session.role === 'RECYCLER' && plant.ownerId.toString() !== session.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    let latestScore = await PlantTrustScore.findOne({ plantId: plant._id })
      .sort({ calculatedAt: -1 })
      .lean();

    if (!latestScore) {
      const fresh = await calculatePlantTrustScore(plant._id.toString());
      return NextResponse.json({ plant, trustScore: fresh });
    }

    return NextResponse.json({ plant, trustScore: latestScore });
  } catch (error) {
    console.error('GET /api/plants/[id]/trust-score error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
