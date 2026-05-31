import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = session.user.id as string;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
  if ((user as any).role === 'ADMIN') {
    return NextResponse.json({ error: 'Admin accounts cannot be self-deleted' }, { status: 400 });
  }

  // Cascade deletes all: subscription, notifications, documentRequests,
  // networkRequests, auditLogs (SetNull), paymentRequests
  await prisma.user.delete({ where: { id: userId } });

  return NextResponse.json({ success: true });
}
