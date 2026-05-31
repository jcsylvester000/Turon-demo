import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const qrCodes = await prisma.qrCode.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ qrCodes });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { tier, label, imageData } = await req.json();
  if (!tier || !label || !imageData) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  // Deactivate old QR codes for this tier
  await prisma.qrCode.updateMany({
    where: { tier, isActive: true },
    data: { isActive: false },
  });

  // Create new active QR code
  const qrCode = await prisma.qrCode.create({
    data: { tier, label, imageData, isActive: true },
  });

  await prisma.auditLog.create({
    data: {
      userName: session.user.name || 'Admin',
      action: 'QR Code Updated',
      category: 'ADMIN',
      detail: `${tier} QR code updated — ${label}`,
      ip: req.headers.get('x-forwarded-for') || '127.0.0.1',
    },
  });

  return NextResponse.json({ qrCode }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  await prisma.qrCode.update({ where: { id }, data: { isActive: false } });
  return NextResponse.json({ success: true });
}
