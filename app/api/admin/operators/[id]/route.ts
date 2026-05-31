import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { id } = await params;
  const body = await req.json();
  const { businessName, contactNumber, pointOfContact, latitude, longitude, isActive } = body;
  const data: any = {};
  if (businessName !== undefined) data.businessName = businessName;
  if (contactNumber !== undefined) data.contactNumber = contactNumber;
  if (pointOfContact !== undefined) data.pointOfContact = pointOfContact;
  if (latitude !== undefined) data.latitude = parseFloat(latitude);
  if (longitude !== undefined) data.longitude = parseFloat(longitude);
  if (isActive !== undefined) data.isActive = isActive;
  const operator = await prisma.operator.update({ where: { id }, data });
  return NextResponse.json({ operator });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { id } = await params;
  await prisma.operator.update({ where: { id }, data: { isActive: false } });
  return NextResponse.json({ success: true });
}
