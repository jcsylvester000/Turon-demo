import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const from = searchParams.get('from')
    ? new Date(searchParams.get('from')!)
    : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const to = searchParams.get('to') ? new Date(searchParams.get('to')!) : new Date();
  to.setHours(23, 59, 59, 999);
  const group = (searchParams.get('group') || 'daily') as 'daily' | 'weekly' | 'monthly';

  // 1. Plan distribution (total counts, not filtered by date)
  const allSubs = await prisma.subscription.findMany({ select: { tier: true } });
  const planDistribution = { FREE: 0, STARTER: 0, GROWTH: 0 };
  for (const s of allSubs) planDistribution[s.tier as keyof typeof planDistribution]++;

  // 2. Users signed up in range
  const users = await prisma.user.findMany({
    where: { createdAt: { gte: from, lte: to }, role: 'USER' },
    select: { createdAt: true },
    orderBy: { createdAt: 'asc' },
  });

  // 3. Group signups by period
  const buckets: Record<string, number> = {};
  for (const u of users) {
    let key: string;
    const d = u.createdAt;
    if (group === 'monthly') {
      key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    } else if (group === 'weekly') {
      const startOfWeek = new Date(d);
      startOfWeek.setDate(d.getDate() - d.getDay());
      key = startOfWeek.toISOString().slice(0, 10);
    } else {
      key = d.toISOString().slice(0, 10);
    }
    buckets[key] = (buckets[key] || 0) + 1;
  }
  const signupsByPeriod = Object.entries(buckets)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // 4. Total user count
  const totalUsers = await prisma.user.count({ where: { role: 'USER' } });

  // 5. Top AI agencies (from document requests in range)
  const docRequests = await prisma.documentRequest.findMany({
    where: { createdAt: { gte: from, lte: to } },
    select: { agency: true },
  });
  const agencyCounts: Record<string, number> = {};
  for (const d of docRequests) agencyCounts[d.agency] = (agencyCounts[d.agency] || 0) + 1;
  const topAgencies = Object.entries(agencyCounts)
    .map(([agency, count]) => ({ agency: agency.split('/')[0].trim(), count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // 6. Top services / networks (from network requests in range)
  const netRequests = await prisma.networkRequest.findMany({
    where: { createdAt: { gte: from, lte: to } },
    select: { service: true, serviceType: true },
  });
  const serviceCounts: Record<string, number> = {};
  for (const n of netRequests) {
    const label = n.service === 'ACT_AIRCON' ? `Aircon — ${n.serviceType}` : `GoDrive — ${n.serviceType}`;
    serviceCounts[label] = (serviceCounts[label] || 0) + 1;
  }
  const topServices = Object.entries(serviceCounts)
    .map(([service, count]) => ({ service, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // 7. Upgrade conversions in range
  const upgrades = await prisma.paymentRequest.count({
    where: { status: 'APPROVED', createdAt: { gte: from, lte: to } },
  });

  return NextResponse.json({
    planDistribution,
    signupsByPeriod,
    topAgencies,
    topServices,
    totalUsers,
    upgrades,
    dateRange: { from: from.toISOString(), to: to.toISOString() },
  });
}
