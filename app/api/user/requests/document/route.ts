import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const requests = await prisma.documentRequest.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ requests });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const tier = (session.user as any).subscriptionTier as string;
  if (tier === 'FREE') {
    return NextResponse.json({ error: 'Upgrade required to submit document requests.' }, { status: 403 });
  }

  const { agency, requestType } = await req.json();
  if (!agency || !requestType) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  const request = await prisma.documentRequest.create({
    data: {
      userId: session.user.id,
      agency,
      requestType,
      status: 'PENDING',
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      userName: session.user.name || '',
      action: 'Document Request Submitted',
      category: 'DOCUMENT',
      detail: `${agency} — ${requestType}`,
      ip: req.headers.get('x-forwarded-for') || '0.0.0.0',
    },
  });

  await prisma.notification.create({
    data: {
      userId: session.user.id,
      type: 'DOCUMENT',
      title: 'Document Request Received',
      message: `Your request for "${requestType}" has been submitted. Our team will process it within 24–48 hours.`,
    },
  });

  return NextResponse.json({ request }, { status: 201 });
}
