import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { User, AuditLog } from '@/models';
import { verifyPassword, setSessionCookie, getDashboardPathForRole } from '@/lib/auth';
import { ensureDemoUsers, isDemoEmail } from '@/lib/ensureDemoUsers';

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid email or password format' }, { status: 400 });
    }

    await connectDB();

    const emailLower = parsed.data.email.toLowerCase();
    let user = await User.findOne({ email: emailLower });
    if (!user && isDemoEmail(emailLower)) {
      await ensureDemoUsers();
      user = await User.findOne({ email: emailLower });
    }
    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    await setSessionCookie({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    await AuditLog.create({
      actorId: user._id,
      actorRole: user.role,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user._id.toString(),
      summary: `${user.role} signed in: ${user.email}`,
      isDemo: user.isDemo,
    });

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        organizationName: user.organizationName,
        isDemo: user.isDemo,
      },
      redirectTo: getDashboardPathForRole(user.role),
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
