import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { User, Producer, AuditLog } from '@/models';
import { hashPassword, setSessionCookie, getDashboardPathForRole } from '@/lib/auth';

const RegisterSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  role: z.enum(['RECYCLER', 'PRODUCER', 'AUDITOR']),
  organizationName: z.string().min(2).max(150).optional(),
  phone: z.string().max(20).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid registration data', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await User.findOne({ email: parsed.data.email.toLowerCase() });
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await User.create({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      passwordHash,
      role: parsed.data.role,
      organizationName: parsed.data.organizationName || parsed.data.name,
      phone: parsed.data.phone,
      isDemo: false,
    });

    if (user.role === 'PRODUCER') {
      await Producer.create({
        userId: user._id,
        companyName: user.organizationName || user.name,
        brandName: user.organizationName || user.name,
        gstin: '27AABCU9603R1ZM',
        eprRegistrationNo: `CPCB-PIBO-${Date.now().toString().slice(-6)}`,
        category: 'BRAND_OWNER',
        materialCategory: 'Plastic Packaging',
        annualTargetCredits: 100,
        fulfilledCredits: 0,
        retiredCredits: 0,
        complianceYear: 'FY 2025-26',
        isDemo: false,
      });
    }

    await AuditLog.create({
      actorId: user._id,
      actorRole: user.role,
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: user._id.toString(),
      summary: `New ${user.role} account registered: ${user.email}`,
      isDemo: false,
    });

    await setSessionCookie({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return NextResponse.json(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          organizationName: user.organizationName,
        },
        redirectTo: getDashboardPathForRole(user.role),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
