import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const requests = await prisma.networkRequest.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    include: { operator: { select: { businessName: true, contactNumber: true, pointOfContact: true } } },
  });

  return NextResponse.json({ requests });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { service, serviceType, serviceDate, address, operators, operatorId } = await req.json();
  if (!service || !serviceType || !serviceDate || !address) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  // Resolve operator name for audit/notification
  let operatorName = operators?.[0] || '';
  if (operatorId) {
    const op = await prisma.operator.findUnique({ where: { id: operatorId }, select: { businessName: true } });
    if (op) operatorName = op.businessName;
  }

  const request = await prisma.networkRequest.create({
    data: {
      userId: session.user.id,
      service,
      serviceType,
      serviceDate,
      address,
      operators: operatorId ? [operatorName] : (operators || []),
      operatorId: operatorId || null,
      status: 'PENDING',
    },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      userName: session.user.name || '',
      action: `Network Request — ${service === 'ACT_AIRCON' ? 'ACT Aircon' : 'GoDrive'}`,
      category: 'NETWORK',
      detail: `${serviceType}, ${serviceDate}, ${address}${operatorName ? ` — ${operatorName}` : ''}`,
      ip: req.headers.get('x-forwarded-for') || '0.0.0.0',
    },
  });

  // User confirmation notification
  await prisma.notification.create({
    data: {
      userId: session.user.id,
      type: 'NETWORK',
      title: `${service === 'ACT_AIRCON' ? 'ACT Aircon' : 'GoDrive'} Booking Submitted`,
      message: `Your ${serviceType} request${operatorName ? ` with ${operatorName}` : ''} on ${serviceDate} has been received. An operator will contact you within 24 hours.`,
    },
  });

  // Admin notification — notify all admin accounts
  const admins = await prisma.user.findMany({ where: { role: 'ADMIN' }, select: { id: true } });
  if (admins.length > 0) {
    await prisma.notification.createMany({
      data: admins.map(admin => ({
        userId: admin.id,
        type: 'NETWORK' as any,
        title: 'New Service Booking',
        message: `${session.user!.name} scheduled ${serviceType} (${service === 'ACT_AIRCON' ? 'ACT Aircon' : 'GoDrive'})${operatorName ? ` with ${operatorName}` : ''} on ${serviceDate}.`,
      })),
    });
  }

  return NextResponse.json({ request }, { status: 201 });
}
