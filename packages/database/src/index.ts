
import { PrismaClient } from './generated/prisma';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import 'dotenv/config';

// ၁။ Docker PostgreSQL ဆီသို့ Connection Pool တည်ဆောက်ခြင်း
const pool = new pg.Pool({ 
  connectionString: process.env.DATABASE_URL 
});

// ၂။ Prisma 7 ရဲ့ Native Driver Adapter အဖြစ် ပြောင်းလဲခြင်း
const adapter = new PrismaPg(pool);

// ၃။ Development Mode တွင် Connection တွေ အလွန်အကျွံ ပွပွားမသွားစေရန် Global Object တွင် သိမ်းဆည်းခြင်း
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient({
  adapter,
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// ၄။ အခြား Apps (Express, Next.js) က သုံးနိုင်ရန် Types များနှင့် Client ကို အားလုံး ပြန် export ထုတ်ပေးခြင်း
export * from './generated/prisma';