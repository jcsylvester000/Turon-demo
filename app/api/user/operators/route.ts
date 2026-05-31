import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const service = new URL(req.url).searchParams.get('service') || 'ACT_AIRCON';
  const operators = await prisma.operator.findMany({
    where: { service: service as any, isActive: true },
    orderBy: { businessName: 'asc' },
    select: {
      id: true,
      businessName: true,
      contactNumber: true,
      pointOfContact: true,
      latitude: true,
      longitude: true,
      service: true,
    },
  });
  return NextResponse.json({ operators });
}
