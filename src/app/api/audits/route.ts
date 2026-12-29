import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { AuditLog } from '@/models';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const query = session.role === 'AUDITOR' ? {} : { actorId: session.userId };
    const logs = await AuditLog.find(query)
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('actorId', 'name email role')
      .lean();

    return NextResponse.json({ audits: logs });
  } catch (error) {
    console.error('GET /api/audits error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
