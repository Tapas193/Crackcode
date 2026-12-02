import { IngestionService } from '../src/services/IngestionService.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Starting CrackCode Database Ingestion & Seeding ---');
  const result = await IngestionService.runSync({ triggeredBy: 'INITIAL_SEED' });
  console.log('--- Seeding Result Summary ---');
  console.log(JSON.stringify(result, null, 2));
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

