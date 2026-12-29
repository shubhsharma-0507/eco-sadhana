import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { AuditLog } from '@/models';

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

    const audit = await AuditLog.findById(id).populate('actorId', 'name email role').lean();
    if (!audit) {
      return NextResponse.json({ error: 'Audit record not found' }, { status: 404 });
    }

    return NextResponse.json({ audit });
  } catch (error) {
    console.error('GET /api/audits/[id] error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
