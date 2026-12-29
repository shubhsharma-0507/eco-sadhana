import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { TelemetryReading, GatewayDevice } from '@/models';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ plantId: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { plantId } = await context.params;
    await connectDB();

    const readings = await TelemetryReading.find({ plantId })
      .sort({ timestamp: -1 })
      .limit(50)
      .lean();

    const gateway = await GatewayDevice.findOne({ plantId }).select('-apiKeyHash').lean();

    return NextResponse.json({ readings, gateway });
  } catch (error) {
    console.error('GET /api/telemetry/[plantId] error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
