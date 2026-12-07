import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.ts';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const queryLogging = process.env.PRISMA_QUERY_LOG === 'true';

export const prisma = new PrismaClient({
  adapter,
  ...(queryLogging ? { log: [{ emit: 'event', level: 'query' }] } : {}),
});

if (queryLogging) {
  prisma.$on('query', (event) => {
    if (event.duration >= 100) {
      console.info(`[slow query: ${event.duration} ms]`, event.query);
    }
  });
}
