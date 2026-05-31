import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await params;

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
  if ((user as any).role === 'ADMIN') {
    return NextResponse.json({ error: 'Cannot delete admin accounts' }, { status: 400 });
  }

  // Prisma cascade (onDelete: Cascade / SetNull) handles all related records
  await prisma.user.delete({ where: { id } });

  // Audit log — note: userId is null because user no longer exists
  await prisma.auditLog.create({
    data: {
      userName: session.user.name || 'Admin',
      action: 'User Account Deleted',
      category: 'ADMIN',
      detail: `Permanently deleted account: ${user.email} (${user.name})`,
      ip: req.headers.get('x-forwarded-for') || '127.0.0.1',
    },
  });

  return NextResponse.json({ success: true });
}
