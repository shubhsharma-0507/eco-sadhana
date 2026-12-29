import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { Producer } from '@/models';

const UpdateProducerSchema = z.object({
  annualTargetCredits: z.number().positive().optional(),
  materialCategory: z.string().min(2).optional(),
  complianceYear: z.string().min(4).optional(),
});

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    if (session.role === 'PRODUCER') {
      const producer = await Producer.findOne({ userId: session.userId }).lean();
      return NextResponse.json({ producer });
    }

    const producers = await Producer.find({}).lean();
    return NextResponse.json({ producers });
  } catch (error) {
    console.error('GET /api/producers error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== 'PRODUCER') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = UpdateProducerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid producer update' }, { status: 400 });
    }

    await connectDB();
    const producer = await Producer.findOneAndUpdate(
      { userId: session.userId },
      { $set: parsed.data },
      { new: true }
    ).lean();

    return NextResponse.json({ producer });
  } catch (error) {
    console.error('PATCH /api/producers error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
