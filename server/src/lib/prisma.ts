import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prismaGlobal?: PrismaClient;
};

export function getPrisma(): PrismaClient {
  if (!globalForPrisma.prismaGlobal) {
    globalForPrisma.prismaGlobal = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error']
    });
  }
  return globalForPrisma.prismaGlobal;
}

// Lazy proxy so module import never instantiates PrismaClient before a route executes
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrisma() as any;
    const value = client[prop];
    return typeof value === 'function' ? value.bind(client) : value;
  }
});

export default prisma;
