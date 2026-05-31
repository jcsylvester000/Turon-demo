import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const [
    totalUsers,
    starterCount,
    growthCount,
    pendingDocs,
    pendingNetwork,
    recentUsers,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'USER' } }),
    prisma.subscription.count({ where: { tier: 'STARTER' } }),
    prisma.subscription.count({ where: { tier: 'GROWTH' } }),
    prisma.documentRequest.count({ where: { status: 'PENDING' } }),
    prisma.networkRequest.count({ where: { status: 'PENDING' } }),
    prisma.user.count({
      where: {
        role: 'USER',
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    }),
  ]);

  return NextResponse.json({
    totalUsers,
    starterCount,
    growthCount,
    freeCount: totalUsers - starterCount - growthCount,
    pendingDocs,
    pendingNetwork,
    recentUsers,
  });
}
