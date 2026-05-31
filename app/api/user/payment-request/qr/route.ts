import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const tier = new URL(req.url).searchParams.get('tier');
  if (!tier) return NextResponse.json({ error: 'Missing tier' }, { status: 400 });

  const qrCode = await prisma.qrCode.findFirst({
    where: { tier: tier as any, isActive: true },
    orderBy: { createdAt: 'desc' },
    select: { id: true, tier: true, label: true, imageData: true, createdAt: true },
  });

  return NextResponse.json({ qrCode });
}
