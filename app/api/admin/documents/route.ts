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
  const page = parseInt(searchParams.get('page') || '1');
  const limit = 20;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (status) where.status = status;

  const [requests, total] = await Promise.all([
    prisma.documentRequest.findMany({
      where,
      include: { user: { select: { name: true, businessName: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.documentRequest.count({ where }),
  ]);

  return NextResponse.json({ requests, total, page, pages: Math.ceil(total / limit) });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id, status, fileName, fileUrl } = await req.json();
  if (!id || !status) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

  const completedAt = status === 'COMPLETED' ? new Date() : undefined;

  const updated = await prisma.documentRequest.update({
    where: { id },
    data: {
      status,
      fileName: fileName || undefined,
      fileUrl: fileUrl || undefined,
      providedAt: completedAt,
    },
    include: { user: true },
  });

  const completedAtStr = completedAt
    ? ` — completed at ${completedAt.toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}`
    : '';

  await prisma.auditLog.create({
    data: {
      userName: 'Admin',
      action: 'Document Status Updated',
      category: 'ADMIN',
      detail: `DR ${id.slice(-6)} → ${status}${fileName ? ` · ${fileName}` : ''}${completedAtStr}`,
      ip: req.headers.get('x-forwarded-for') || '127.0.0.1',
    },
  });

  if (status === 'COMPLETED') {
    await prisma.notification.create({
      data: {
        userId: updated.userId,
        type: 'DOCUMENT',
        title: 'AI Agency Document Ready',
        message: `Your document "${updated.requestType}" has been completed and is ready for download from your dashboard.`,
      },
    });
  }

  return NextResponse.json({ request: updated });
}
