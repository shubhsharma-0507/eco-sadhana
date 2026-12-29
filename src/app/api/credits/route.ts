import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { EprCredit, CreditTransaction } from '@/models';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    let creditQuery: Record<string, unknown> = {};
    if (session.role === 'RECYCLER') {
      creditQuery = { recyclerUserId: session.userId };
    } else if (session.role === 'PRODUCER') {
      // Producers can see available credits in marketplace + their own owned credits
      creditQuery = {
        $or: [{ currentOwnerId: session.userId }, { availableCredits: { $gt: 0 } }],
      };
    }

    const credits = await EprCredit.find(creditQuery)
      .sort({ createdAt: -1 })
      .populate('plantId', 'name plantCode verificationType latestTrustScore')
      .populate('batchId', 'batchCode outputWeightKg verificationStatus verificationHash')
      .populate('currentOwnerId', 'name organizationName role')
      .lean();

    const transactions = await CreditTransaction.find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('creditId', 'creditCode materialCategory')
      .populate('fromUserId', 'name organizationName')
      .populate('toUserId', 'name organizationName')
      .lean();

    return NextResponse.json({ credits, transactions });
  } catch (error) {
    console.error('GET /api/credits error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
