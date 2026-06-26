import { prisma } from '@sass-pos/database';

async function main() {
  try {
    const result = await prisma.$queryRaw`SELECT 1 as connected`;
    console.log('✅ Database Connected Successfully:', result);
  } catch (error) {
    console.error('❌ Database Connection Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
