"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const IngestionService_js_1 = require("../src/services/IngestionService.js");
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('--- Starting CrackCode Database Ingestion & Seeding ---');
    const result = await IngestionService_js_1.IngestionService.runSync({ triggeredBy: 'INITIAL_SEED' });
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
