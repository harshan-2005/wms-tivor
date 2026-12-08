import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // Seed bridge master (WMS-BR-003: names from master, not code)
  await prisma.bridge.upsert({
    where: { name: 'Weighment One' },
    update: {},
    create: { name: 'Weighment One' },
  });
  await prisma.bridge.upsert({
    where: { name: 'Weighment Two' },
    update: {},
    create: { name: 'Weighment Two' },
  });

  // Seed default admin user (WMS-RK-001)
  const crypto = await import('crypto');
  const hash = crypto.createHash('sha256').update('admin123').digest('hex');
  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: { username: 'admin', passwordHash: hash, fullName: 'Administrator', role: 'ADMIN' },
  });

  // Seed machine settings with no defaults (WMS-SC-004)
  await prisma.machineSettings.upsert({
    where: { machineName: 'BHOSARI-GATE-1' },
    update: {},
    create: { machineName: 'BHOSARI-GATE-1' },
  });

  console.log('Seed complete — Weighment One, Weighment Two bridges created');
}

main().catch(console.error).finally(() => prisma.$disconnect());
