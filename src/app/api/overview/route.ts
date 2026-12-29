import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { Plant, VerificationBatch, Anomaly, EprCredit, TelemetryReading, Producer } from '@/models';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    let plantFilter: Record<string, unknown> = {};
    if (session.role === 'RECYCLER') {
      plantFilter = { ownerId: session.userId };
    }

    const plants = await Plant.find(plantFilter).lean();
    const plantIds = plants.map((p) => p._id);

    const batches = await VerificationBatch.find(
      session.role === 'RECYCLER' ? { plantId: { $in: plantIds } } : {}
    )
      .sort({ createdAt: 1 })
      .lean();

    const openAnomalies = await Anomaly.countDocuments({
      ...(session.role === 'RECYCLER' ? { plantId: { $in: plantIds } } : {}),
      reviewStatus: 'OPEN',
    });

    const credits = await EprCredit.find(
      session.role === 'RECYCLER'
        ? { recyclerUserId: session.userId }
        : session.role === 'PRODUCER'
          ? { currentOwnerId: session.userId }
          : {}
    ).lean();

    const totalInputKg = batches.reduce((sum, b) => sum + b.inputWeightKg, 0);
    const totalOutputKg = batches.reduce((sum, b) => sum + b.outputWeightKg, 0);
    const totalResidueKg = batches.reduce((sum, b) => sum + b.residueWeightKg, 0);
    const verifiedBatches = batches.filter((b) => b.verificationStatus === 'VERIFIED').length;
    const pendingBatches = batches.filter((b) => b.verificationStatus !== 'VERIFIED').length;
    const totalCredits = credits.reduce((sum, c) => sum + c.totalCredits, 0);
    const avgTrustScore =
      plants.length > 0
        ? Math.round(plants.reduce((sum, p) => sum + p.latestTrustScore, 0) / plants.length)
        : 0;

    // Chart series from real DB batches
    const batchChart = batches.slice(-8).map((b) => ({
      name: b.batchCode,
      inputKg: b.inputWeightKg,
      outputKg: b.outputWeightKg,
      yieldPercent: b.recyclingYieldPercent,
      energyKwh: b.energyConsumedKwh,
    }));

    const recentReadings = await TelemetryReading.find(
      session.role === 'RECYCLER' ? { plantId: { $in: plantIds } } : {}
    )
      .sort({ timestamp: -1 })
      .limit(12)
      .lean();

    const producer =
      session.role === 'PRODUCER' ? await Producer.findOne({ userId: session.userId }).lean() : null;

    return NextResponse.json({
      role: session.role,
      kpis: {
        totalPlants: plants.length,
        iotPlants: plants.filter((p) => p.verificationType === 'IOT_ENABLED').length,
        documentFirstPlants: plants.filter((p) => p.verificationType === 'DOCUMENT_FIRST').length,
        totalInputKg,
        totalOutputKg,
        totalResidueKg,
        verifiedBatches,
        pendingBatches,
        totalCredits: Number(totalCredits.toFixed(2)),
        openAnomalies,
        avgTrustScore,
      },
      batchChart,
      recentReadings: recentReadings.reverse().map((r) => ({
        time: new Date(r.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        activePowerKw: r.activePowerKw,
        energyKwh: r.cumulativeEnergyKwh,
      })),
      producer,
      isDemoDataset: plants.some((p) => p.isDemo),
    });
  } catch (error) {
    console.error('GET /api/overview error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
