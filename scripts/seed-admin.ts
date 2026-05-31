import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@turon.ph';
  const password = 'TuronAdmin2025!';

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log('Admin already exists:', email);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name: 'Turon Admin',
      businessName: 'Turon Solutions Provider',
      businessType: 'corp',
      industry: 'services',
      teamSize: '6-15',
      source: 'internal',
      role: 'ADMIN',
    },
  });

  await prisma.subscription.create({
    data: { userId: admin.id, tier: 'FREE' },
  });

  console.log('✅ Admin created successfully');
  console.log('   Email:', email);
  console.log('   Password:', password);
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
