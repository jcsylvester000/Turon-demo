import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || '';
  const service = searchParams.get('service') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = 20;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (status) where.status = status;
  if (service) where.service = service;

  const [requests, total] = await Promise.all([
    prisma.networkRequest.findMany({
      where,
      include: { user: { select: { name: true, businessName: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.networkRequest.count({ where }),
  ]);

  return NextResponse.json({ requests, total, page, pages: Math.ceil(total / limit) });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id, status, operators } = await req.json();
  if (!id || !status) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

  const updated = await prisma.networkRequest.update({
    where: { id },
    data: {
      status,
      operators: operators || undefined,
      operatorResponseAt: ['OPERATOR_ASSIGNED', 'CONFIRMED'].includes(status) ? new Date() : undefined,
    },
    include: { user: true },
  });

  await prisma.auditLog.create({
    data: {
      userName: 'Admin',
      action: 'Network Request Updated',
      category: 'ADMIN',
      detail: `NR ${id.slice(-6)} set to ${status}`,
      ip: req.headers.get('x-forwarded-for') || '127.0.0.1',
    },
  });

  if (status === 'OPERATOR_ASSIGNED') {
    await prisma.notification.create({
      data: {
        userId: updated.userId,
        type: 'NETWORK',
        title: `Operator Assigned — ${updated.service === 'ACT_AIRCON' ? 'ACT Aircon' : 'GoDrive'}`,
        message: `Your ${updated.serviceType} request has been assigned to an operator. They will contact you within 24 hours.`,
      },
    });
  }

  return NextResponse.json({ request: updated });
}
