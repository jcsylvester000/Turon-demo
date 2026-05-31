import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const service = new URL(req.url).searchParams.get('service');
  const operators = await prisma.operator.findMany({
    where: service ? { service: service as any } : {},
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ operators });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { service, businessName, contactNumber, pointOfContact, latitude, longitude } = await req.json();
  if (!service || !businessName || !contactNumber || !pointOfContact || latitude == null || longitude == null) {
    return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
  }
  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);
  if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return NextResponse.json({ error: 'Invalid coordinates' }, { status: 400 });
  }
  const operator = await prisma.operator.create({
    data: { service, businessName, contactNumber, pointOfContact, latitude: lat, longitude: lng },
  });
  await prisma.auditLog.create({
    data: {
      userName: session.user.name || 'Admin',
      action: 'Operator Added',
      category: 'ADMIN',
      detail: `${service} operator: ${businessName}`,
      ip: req.headers.get('x-forwarded-for') || '127.0.0.1',
    },
  });
  return NextResponse.json({ operator }, { status: 201 });
}
