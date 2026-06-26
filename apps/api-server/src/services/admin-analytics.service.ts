import { prisma } from '@sass-pos/database';

export const AdminAnalyticsService = {
  async getDashboardAnalytics() {
    // Total Shops
    const totalShops = await prisma.tenant.count();

    // Total Users
    const totalUsers = await prisma.user.count();

    // Active Shops
    const activeShops = await prisma.tenant.findMany({
      where: { status: 'ACTIVE' },
      include: { plan: true }
    });

    // Plan Breakdown
    const plans = await prisma.subscriptionPlan.findMany({
      include: {
        _count: {
          select: { tenants: true }
        }
      }
    });

    const planBreakdown = plans.map(p => ({
      name: p.name,
      count: p._count.tenants
    }));

    // Expected MRR
    const expectedMRR = activeShops.reduce((sum, shop) => {
      // Assuming plan.price is a Prisma Decimal, we convert to Number
      return sum + Number(shop.plan.price || 0);
    }, 0);

    // Total Historical Income (From Completed Payments)
    const payments = await prisma.tenantPayment.findMany({
      where: { status: 'COMPLETED' }
    });

    const totalIncomeEver = payments.reduce((sum, p) => sum + Number(p.amount), 0);

    // Income This Month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const thisMonthPayments = payments.filter(p => new Date(p.updatedAt) >= startOfMonth);
    const incomeThisMonth = thisMonthPayments.reduce((sum, p) => sum + Number(p.amount), 0);

    return {
      totalShops,
      totalUsers,
      expectedMRR,
      totalIncomeEver,
      incomeThisMonth,
      planBreakdown
    };
  }
};
