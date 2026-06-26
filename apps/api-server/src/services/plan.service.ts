import { prisma } from '@sass-pos/database';
import { CreatePlanDTO, UpdatePlanDTO } from '../schemas/plan.schema';
import { AppError } from '../utils/AppError';

export const PlanService = {
  async getAllPlans() {
    return prisma.subscriptionPlan.findMany({
      orderBy: { price: 'asc' }
    });
  },

  async getPlanById(id: string) {
    const plan = await prisma.subscriptionPlan.findUnique({ where: { id } });
    if (!plan) throw new AppError('Subscription plan not found', 404);
    return plan;
  },

  async createPlan(data: CreatePlanDTO) {
    // Check for duplicate name
    const existing = await prisma.subscriptionPlan.findFirst({ where: { name: data.name } });
    if (existing) throw new AppError('Plan with this name already exists', 400);

    return prisma.subscriptionPlan.create({ data });
  },

  async updatePlan(id: string, data: UpdatePlanDTO) {
    await this.getPlanById(id); // Verify existence
    return prisma.subscriptionPlan.update({
      where: { id },
      data,
    });
  },

  async deletePlan(id: string) {
    await this.getPlanById(id); // Verify existence
    
    // Ensure no tenants are actively using this plan
    const tenantsCount = await prisma.tenant.count({ where: { planId: id } });
    if (tenantsCount > 0) {
      throw new AppError('Cannot delete plan. It is currently assigned to one or more tenants.', 400);
    }
    
    return prisma.subscriptionPlan.delete({ where: { id } });
  }
};
