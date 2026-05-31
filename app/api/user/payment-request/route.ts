import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const formData = await req.formData();
  const tier = formData.get('tier') as string;
  const file = formData.get('file') as File | null;
  const paymentMethod = (formData.get('paymentMethod') as string) || 'GCash';

  if (!tier || !file) {
    return NextResponse.json({ error: 'Missing tier or file' }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const base64 = Buffer.from(bytes).toString('base64');
  const mimeType = file.type || 'image/jpeg';
  const fileName = file.name;
  const fileDataUrl = `data:${mimeType};base64,${base64}`;

  const paymentRequest = await prisma.paymentRequest.create({
    data: {
      userId: session.user.id,
      tier: tier as any,
      paymentMethod,
      fileName,
      fileData: fileDataUrl,
      status: 'PENDING',
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      userName: session.user.name || session.user.email || 'User',
      action: 'Payment Proof Submitted',
      category: 'SUBSCRIPTION',
      detail: `${tier} plan — ${paymentMethod} proof uploaded`,
      ip: req.headers.get('x-forwarded-for') || '127.0.0.1',
    },
  });

  return NextResponse.json({ paymentRequest }, { status: 201 });
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const paymentRequests = await prisma.paymentRequest.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      tier: true,
      paymentMethod: true,
      fileName: true,
      status: true,
      reviewNote: true,
      createdAt: true,
      reviewedAt: true,
    },
  });

  return NextResponse.json({ paymentRequests });
}
