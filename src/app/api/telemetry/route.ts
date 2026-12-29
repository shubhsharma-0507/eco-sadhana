import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { Plant, TelemetryReading, GatewayDevice } from '@/models';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    let plantIds: string[] | null = null;
    if (session.role === 'RECYCLER') {
      const ownedPlants = await Plant.find({ ownerId: session.userId }).select('_id').lean();
      plantIds = ownedPlants.map((p) => p._id.toString());
    }

    const query = plantIds ? { plantId: { $in: plantIds } } : {};
    const readings = await TelemetryReading.find(query)
      .sort({ timestamp: -1 })
      .limit(50)
      .populate('plantId', 'name plantCode verificationType')
      .lean();

    const gateways = await GatewayDevice.find(query)
      .select('-apiKeyHash')
      .populate('plantId', 'name plantCode')
      .lean();

    return NextResponse.json({ readings, gateways });
  } catch (error) {
    console.error('GET /api/telemetry error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
