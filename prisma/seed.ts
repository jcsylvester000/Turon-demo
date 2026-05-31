import { PrismaClient, Role, Tier, DocStatus, NetworkStatus, ServiceType, AuditCategory, NotificationType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Admin user
  const adminHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL || 'admin@turon.ph' },
    update: {},
    create: {
      email: process.env.ADMIN_EMAIL || 'admin@turon.ph',
      passwordHash: adminHash,
      name: 'Admin',
      businessName: 'Turon Solutions',
      role: Role.ADMIN,
    },
  });
  console.log('✅ Admin user:', admin.email);

  // Demo users
  const demoPassword = await bcrypt.hash('demo1234', 12);

  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'juan@example.com' },
      update: {},
      create: {
        email: 'juan@example.com',
        passwordHash: demoPassword,
        name: 'Juan Dela Cruz',
        businessName: "Juan's Bakery",
        businessType: 'smc',
        industry: 'food',
        teamSize: '2-5',
        source: 'google',
        createdAt: new Date('2026-04-15'),
      },
    }),
    prisma.user.upsert({
      where: { email: 'maria@example.com' },
      update: {},
      create: {
        email: 'maria@example.com',
        passwordHash: demoPassword,
        name: 'Maria Santos',
        businessName: 'Santos Salon',
        businessType: 'sole',
        industry: 'services',
        teamSize: '1',
        source: 'referral',
        createdAt: new Date('2026-04-20'),
      },
    }),
    prisma.user.upsert({
      where: { email: 'pedro@example.com' },
      update: {},
      create: {
        email: 'pedro@example.com',
        passwordHash: demoPassword,
        name: 'Pedro Reyes',
        businessName: 'Reyes Hardware',
        businessType: 'sole',
        industry: 'retail',
        teamSize: '6-15',
        source: 'social',
        createdAt: new Date('2026-05-01'),
      },
    }),
    prisma.user.upsert({
      where: { email: 'ana@example.com' },
      update: {},
      create: {
        email: 'ana@example.com',
        passwordHash: demoPassword,
        name: 'Ana Garcia',
        businessName: 'Garcia Clinic',
        businessType: 'corp',
        industry: 'health',
        teamSize: '6-15',
        source: 'referral',
        createdAt: new Date('2026-04-10'),
      },
    }),
    prisma.user.upsert({
      where: { email: 'carlos@example.com' },
      update: {},
      create: {
        email: 'carlos@example.com',
        passwordHash: demoPassword,
        name: 'Carlos Bautista',
        businessName: 'Bautista Logistics',
        businessType: 'smc',
        industry: 'logistics',
        teamSize: '16-50',
        source: 'event',
        createdAt: new Date('2026-05-10'),
      },
    }),
    prisma.user.upsert({
      where: { email: 'rosa@example.com' },
      update: {},
      create: {
        email: 'rosa@example.com',
        passwordHash: demoPassword,
        name: 'Rosa Fernandez',
        businessName: 'Fernandez Events',
        businessType: 'sole',
        industry: 'other',
        teamSize: '2-5',
        source: 'wom',
        createdAt: new Date('2026-05-15'),
      },
    }),
  ]);

  const [juan, maria, pedro, ana, carlos] = users;
  console.log('✅ Demo users created');

  // Subscriptions
  const exp = (days: number) => {
    const d = new Date('2026-05-29');
    d.setDate(d.getDate() + days);
    return d;
  };

  await Promise.all([
    prisma.subscription.upsert({
      where: { userId: juan.id },
      update: {},
      create: { userId: juan.id, tier: Tier.GROWTH, expiresAt: exp(2), paymentProofUrl: 'gcash_payment_juan.jpg' },
    }),
    prisma.subscription.upsert({
      where: { userId: maria.id },
      update: {},
      create: { userId: maria.id, tier: Tier.STARTER, expiresAt: exp(1), paymentProofUrl: 'gcash_payment_maria.jpg' },
    }),
    prisma.subscription.upsert({
      where: { userId: pedro.id },
      update: {},
      create: { userId: pedro.id, tier: Tier.FREE },
    }),
    prisma.subscription.upsert({
      where: { userId: ana.id },
      update: {},
      create: { userId: ana.id, tier: Tier.GROWTH, expiresAt: exp(18), paymentProofUrl: 'gcash_payment_ana.jpg' },
    }),
    prisma.subscription.upsert({
      where: { userId: carlos.id },
      update: {},
      create: { userId: carlos.id, tier: Tier.STARTER, expiresAt: exp(12), paymentProofUrl: 'gcash_payment_carlos.jpg' },
    }),
  ]);
  console.log('✅ Subscriptions created');

  // Document requests
  await prisma.documentRequest.createMany({
    data: [
      { userId: juan.id, agency: 'Market Research / Competitor Analysis', requestType: 'Full Competitor Analysis Report', status: DocStatus.COMPLETED, fileName: 'MarketAnalysis_DR001.pdf', providedAt: new Date('2026-05-22'), createdAt: new Date('2026-05-20T09:15:00') },
      { userId: maria.id, agency: 'Documentation & SOP Creator', requestType: 'Operations SOP Document', status: DocStatus.COMPLETED, fileName: 'Operations_SOP_DR002.pdf', providedAt: new Date('2026-05-19'), createdAt: new Date('2026-05-18T14:30:00') },
      { userId: juan.id, agency: 'Market Forecast / Analysis', requestType: '3-Month Revenue Forecast', status: DocStatus.PROCESSING, createdAt: new Date('2026-05-25T11:00:00') },
      { userId: pedro.id, agency: 'Property Matchmaking Agency', requestType: 'Property Search & Match', status: DocStatus.PENDING, createdAt: new Date('2026-05-27T16:45:00') },
      { userId: ana.id, agency: 'Documentation & SOP Creator', requestType: 'HR Policy Manual', status: DocStatus.PENDING, createdAt: new Date('2026-05-28T10:00:00') },
    ],
    skipDuplicates: true,
  });
  console.log('✅ Document requests created');

  // Network requests
  const ts = (hoursAgo: number) => {
    const d = new Date('2026-05-29T10:00:00');
    d.setHours(d.getHours() - hoursAgo);
    return d;
  };

  await prisma.networkRequest.createMany({
    data: [
      { userId: juan.id, service: ServiceType.ACT_AIRCON, serviceType: 'Cleaning', serviceDate: '2026-06-05', address: '123 Padre Faura St, Ermita, Manila', operators: ['CoolBreeze Services', 'Arctic Air Solutions'], status: NetworkStatus.PENDING, createdAt: ts(85) },
      { userId: ana.id, service: ServiceType.ACT_AIRCON, serviceType: 'Installation', serviceDate: '2026-06-10', address: '456 McKinley Rd, BGC, Taguig', operators: ['ProCool Technicians'], status: NetworkStatus.OPERATOR_ASSIGNED, operatorResponseAt: ts(38), createdAt: ts(40) },
      { userId: juan.id, service: ServiceType.GODRIVE, serviceType: 'Same-day Delivery', serviceDate: '2026-06-01', address: '789 Espana Blvd, Sampaloc, Manila', operators: [], status: NetworkStatus.PENDING, createdAt: ts(20) },
      { userId: maria.id, service: ServiceType.ACT_AIRCON, serviceType: 'Cleaning', serviceDate: '2026-06-08', address: '321 Aurora Blvd, Quezon City', operators: ['FreshAir PH', 'IceMaster AC'], status: NetworkStatus.PENDING, createdAt: ts(95) },
      { userId: carlos.id, service: ServiceType.GODRIVE, serviceType: 'Operator Registration', serviceDate: '—', address: 'Pasig City', operators: [], status: NetworkStatus.CONFIRMED, operatorResponseAt: ts(9), createdAt: ts(10) },
    ],
    skipDuplicates: true,
  });
  console.log('✅ Network requests created');

  // Notifications for Juan
  await prisma.notification.createMany({
    data: [
      { userId: juan.id, type: NotificationType.UPGRADE, title: 'Account Upgraded to Growth', message: 'Congratulations! Your account has been upgraded to the Growth plan. You now have access to 2 AI Agency tools and all Services Networks.', read: false },
      { userId: juan.id, type: NotificationType.DOCUMENT, title: 'AI Agency Document Ready', message: "Your Market Research Report for \"Juan's Bakery\" has been completed and is ready for download.", read: false },
      { userId: juan.id, type: NotificationType.NETWORK, title: 'Message from ACT Aircon Services', message: 'Your aircon cleaning request has been assigned to a nearby operator. Operator will contact you within 24 hours.', read: true },
      { userId: juan.id, type: NotificationType.INFO, title: 'Welcome to Turon Solutions', message: 'Your account is now active. Explore our AI Agency tools and partner networks to start growing your business.', read: true },
    ],
    skipDuplicates: true,
  });
  console.log('✅ Notifications created');

  // Audit logs
  await prisma.auditLog.createMany({
    data: [
      { userId: juan.id, userName: 'Juan Dela Cruz', action: 'User Login', category: AuditCategory.AUTH, detail: 'Successful login', ip: '192.168.1.101', createdAt: new Date('2026-05-29T08:32:14') },
      { userId: juan.id, userName: 'Juan Dela Cruz', action: 'Document Request Submitted', category: AuditCategory.DOCUMENT, detail: 'Market Forecast / Analysis — 3-Month Revenue', ip: '192.168.1.101', createdAt: new Date('2026-05-29T08:35:02') },
      { userId: maria.id, userName: 'Maria Santos', action: 'User Login', category: AuditCategory.AUTH, detail: 'Successful login', ip: '10.0.0.45', createdAt: new Date('2026-05-29T07:14:55') },
      { userId: ana.id, userName: 'Ana Garcia', action: 'Network Request — ACT Aircon', category: AuditCategory.NETWORK, detail: 'Aircon cleaning, 2026-06-05, BGC Taguig', ip: '10.0.0.88', createdAt: new Date('2026-05-28T18:22:30') },
      { userId: juan.id, userName: 'Juan Dela Cruz', action: 'Network Request — GoDrive', category: AuditCategory.NETWORK, detail: 'Same-day Delivery, Quezon City', ip: '192.168.1.101', createdAt: new Date('2026-05-28T15:10:08') },
      { userName: 'Admin', action: 'Subscription Upgraded', category: AuditCategory.ADMIN, detail: 'User maria@example.com upgraded to Starter', ip: '127.0.0.1', createdAt: new Date('2026-05-28T11:03:44') },
      { userId: pedro.id, userName: 'Pedro Reyes', action: 'Document Request Submitted', category: AuditCategory.DOCUMENT, detail: 'Property Matchmaking — Property Search & Match', ip: '172.16.0.22', createdAt: new Date('2026-05-27T16:44:20') },
      { userId: carlos.id, userName: 'Carlos Bautista', action: 'User Registration', category: AuditCategory.AUTH, detail: 'New account created — Starter plan', ip: '10.10.0.33', createdAt: new Date('2026-05-27T14:11:09') },
      { userName: 'Admin', action: 'Document Uploaded', category: AuditCategory.ADMIN, detail: 'DR001 completed — MarketAnalysis_DR001.pdf', ip: '127.0.0.1', createdAt: new Date('2026-05-27T09:55:33') },
      { userId: maria.id, userName: 'Maria Santos', action: 'Subscription Payment', category: AuditCategory.SUBSCRIPTION, detail: 'GCash payment submitted for Starter plan', ip: '10.0.0.45', createdAt: new Date('2026-05-26T13:30:17') },
      { userId: juan.id, userName: 'Juan Dela Cruz', action: 'Subscription Upgraded', category: AuditCategory.SUBSCRIPTION, detail: 'Account upgraded to Growth plan', ip: '192.168.1.101', createdAt: new Date('2026-05-25T10:22:05') },
      { userId: users[5].id, userName: 'Rosa Fernandez', action: 'User Registration', category: AuditCategory.AUTH, detail: 'New account created — Free plan', ip: '192.168.2.55', createdAt: new Date('2026-05-24T09:00:00') },
    ],
    skipDuplicates: true,
  });
  console.log('✅ Audit logs created');

  console.log('🎉 Seed complete!');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
