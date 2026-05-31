import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { subscription: true },
  });

  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  let sub = user.subscription;
  const now = new Date();

  if (sub && sub.tier !== 'FREE') {
    // 1. Auto-downgrade if expired
    if (sub.expiresAt && sub.expiresAt < now) {
      sub = await prisma.subscription.update({
        where: { userId: user.id },
        data: { tier: 'FREE', expiresAt: null, expiryNotifiedAt: null },
      });

      await prisma.notification.create({
        data: {
          userId: user.id,
          type: 'EXPIRY',
          title: 'Subscription Expired',
          message: 'Your subscription has expired and your account has been moved back to the Free plan. Upload a new payment proof anytime to reactivate.',
        },
      });

      await prisma.auditLog.create({
        data: {
          userId: user.id,
          userName: user.name,
          action: 'Subscription Expired',
          category: 'SUBSCRIPTION',
          detail: 'Account automatically downgraded to Free plan on expiry',
          ip: '0.0.0.0',
        },
      });
    } else if (sub.expiresAt) {
      // 2. Send 3-day warning if not already sent recently
      const threeDaysAhead = new Date(now);
      threeDaysAhead.setDate(threeDaysAhead.getDate() + 3);

      if (sub.expiresAt <= threeDaysAhead) {
        const lastNotified = sub.expiryNotifiedAt;
        const oneDayAgo = new Date(now);
        oneDayAgo.setDate(oneDayAgo.getDate() - 1);

        if (!lastNotified || lastNotified < oneDayAgo) {
          const daysLeft = Math.max(
            1,
            Math.ceil((sub.expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
          );

          await prisma.notification.create({
            data: {
              userId: user.id,
              type: 'EXPIRY',
              title: 'Subscription Expiring Soon',
              message: `Your ${sub.tier} plan expires in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}. Upload a payment proof to renew — otherwise your account will return to the Free plan.`,
            },
          });

          await prisma.subscription.update({
            where: { userId: user.id },
            data: { expiryNotifiedAt: now },
          });

          // Re-read sub so expiryNotifiedAt is current
          sub = await prisma.subscription.findUnique({ where: { userId: user.id } });
        }
      }
    }
  }

  return NextResponse.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    businessName: user.businessName,
    businessType: user.businessType,
    industry: user.industry,
    teamSize: user.teamSize,
    source: user.source,
    joinedDate: user.createdAt.toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    subscription: sub
      ? { tier: sub.tier, expiresAt: sub.expiresAt?.toISOString() ?? null }
      : { tier: 'FREE', expiresAt: null },
  });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { name, businessName, businessType, industry, teamSize, source } = body;

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return NextResponse.json({ error: 'Name is required.' }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name: name.trim(),
      businessName: (businessName ?? '').trim(),
      businessType: (businessType ?? '').trim(),
      industry: (industry ?? '').trim(),
      teamSize: (teamSize ?? '').trim(),
      source: (source ?? '').trim(),
    },
  });

  return NextResponse.json({
    id: updated.id,
    email: updated.email,
    name: updated.name,
    businessName: updated.businessName,
    businessType: updated.businessType,
    industry: updated.industry,
    teamSize: updated.teamSize,
    source: updated.source,
  });
}
