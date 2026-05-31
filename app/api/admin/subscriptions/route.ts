import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { userId, tier, expiresAt } = await req.json();
  if (!userId || !tier) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId }, include: { subscription: true } });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const subscription = await prisma.subscription.upsert({
    where: { userId },
    update: { tier, expiresAt: expiresAt ? new Date(expiresAt) : null },
    create: { userId, tier, expiresAt: expiresAt ? new Date(expiresAt) : null },
  });

  await prisma.auditLog.create({
    data: {
      userName: 'Admin',
      action: 'Subscription Updated',
      category: 'ADMIN',
      detail: `User ${user.email} set to ${tier}`,
      ip: req.headers.get('x-forwarded-for') || '127.0.0.1',
    },
  });

  await prisma.notification.create({
    data: {
      userId,
      type: 'UPGRADE',
      title: `Account ${tier === 'FREE' ? 'Downgraded' : 'Upgraded'} to ${tier}`,
      message: `Your subscription has been updated to the ${tier} plan by an administrator.`,
    },
  });

  return NextResponse.json({ subscription });
}
