import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, password, businessName, businessType, industry, teamSize, source } = body;
    const email = (body.email as string)?.toLowerCase().trim();

    // 1. Validate all fields are present
    if (!name || !email || !password || !businessName || !businessType || !industry || !teamSize || !source) {
      return Response.json({ error: 'All fields are required' }, { status: 400 });
    }
    if (!email.includes('@')) {
      return Response.json({ error: 'Invalid email address' }, { status: 400 });
    }
    if (password.length < 8) {
      return Response.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    // 2. Check if email already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return Response.json({ error: 'Email already registered' }, { status: 409 });
    }

    // 3. Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // 4. Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        businessName,
        businessType,
        industry,
        teamSize,
        source,
      },
    });

    const ip = req.headers.get('x-forwarded-for') || '0.0.0.0';

    // 5. Create subscription record with FREE tier
    await prisma.subscription.create({
      data: {
        userId: user.id,
        tier: 'FREE',
      },
    });

    // 6. Create welcome notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        type: 'INFO',
        title: 'Welcome to Turon Solutions',
        message:
          'Your account has been created successfully. You are now on the Free plan. Upgrade anytime to access premium features.',
      },
    });

    // 7. Create audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        action: 'User Registration',
        category: 'AUTH',
        detail: 'New account created — Free plan',
        ip,
      },
    });

    // 8. Return 201
    return Response.json({ success: true, userId: user.id }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/register]', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
