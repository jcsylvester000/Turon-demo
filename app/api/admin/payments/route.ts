import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1');
  const statusFilter = searchParams.get('status') || '';
  const limit = 20;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (statusFilter) where.status = statusFilter;

  const [requests, total] = await Promise.all([
    prisma.paymentRequest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      select: {
        id: true,
        userId: true,
        tier: true,
        paymentMethod: true,
        fileName: true,
        fileData: true,
        status: true,
        reviewNote: true,
        createdAt: true,
        reviewedAt: true,
        user: { select: { name: true, businessName: true, email: true } },
      },
    }),
    prisma.paymentRequest.count({ where }),
  ]);

  return NextResponse.json({ requests, total, page, pages: Math.ceil(total / limit) });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id, status, reviewNote } = await req.json();
  if (!id || !status) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

  const paymentRequest = await prisma.paymentRequest.findUnique({
    where: { id },
    include: { user: true },
  });
  if (!paymentRequest) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const now = new Date();

  const updated = await prisma.paymentRequest.update({
    where: { id },
    data: {
      status,
      reviewNote: reviewNote || null,
      reviewedAt: now,
    },
  });

  if (status === 'APPROVED') {
    // 30-day subscription from approval date
    const expiresAt = new Date(now);
    expiresAt.setDate(expiresAt.getDate() + 30);

    await prisma.subscription.upsert({
      where: { userId: paymentRequest.userId },
      update: { tier: paymentRequest.tier, expiresAt, expiryNotifiedAt: null },
      create: { userId: paymentRequest.userId, tier: paymentRequest.tier, expiresAt },
    });

    await prisma.notification.create({
      data: {
        userId: paymentRequest.userId,
        type: 'UPGRADE',
        title: `${paymentRequest.tier} Plan Activated`,
        message: `Your ${paymentRequest.tier} subscription is now active and expires on ${expiresAt.toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' })}. Enjoy your plan!`,
      },
    });

    await prisma.auditLog.create({
      data: {
        userName: session.user.name || 'Admin',
        action: 'Payment Approved',
        category: 'ADMIN',
        detail: `Approved ${paymentRequest.tier} payment (${paymentRequest.paymentMethod}) for ${paymentRequest.user.email} — expires ${expiresAt.toLocaleDateString('en-PH')}`,
        ip: req.headers.get('x-forwarded-for') || '127.0.0.1',
      },
    });
  } else if (status === 'NOT_RECEIVED') {
    await prisma.notification.create({
      data: {
        userId: paymentRequest.userId,
        type: 'INFO',
        title: 'Payment Not Received',
        message: `We could not verify your ${paymentRequest.tier} payment via ${paymentRequest.paymentMethod}. ${reviewNote || 'Please ensure the correct amount was sent and re-upload your proof, or contact support.'}`,
      },
    });

    await prisma.auditLog.create({
      data: {
        userName: session.user.name || 'Admin',
        action: 'Payment Not Received',
        category: 'ADMIN',
        detail: `${paymentRequest.tier} payment not received for ${paymentRequest.user.email}${reviewNote ? ` — ${reviewNote}` : ''}`,
        ip: req.headers.get('x-forwarded-for') || '127.0.0.1',
      },
    });
  } else if (status === 'PENDING') {
    // Admin reset to pending (re-review)
    await prisma.auditLog.create({
      data: {
        userName: session.user.name || 'Admin',
        action: 'Payment Reset to Pending',
        category: 'ADMIN',
        detail: `${paymentRequest.tier} payment reset to pending for ${paymentRequest.user.email}`,
        ip: req.headers.get('x-forwarded-for') || '127.0.0.1',
      },
    });
  }

  return NextResponse.json({ paymentRequest: updated });
}
