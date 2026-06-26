import { prisma } from '@sass-pos/database';
import { CreateBranchDTO, UpdateBranchDTO } from '../schemas/branch.schema';
import { AppError } from '../utils/AppError';

export const BranchService = {
  async getAllBranches(tenantId: string) {
    return prisma.branch.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'asc' }
    });
  },

  async getBranchById(id: string, tenantId: string) {
    const branch = await prisma.branch.findFirst({
      where: { id, tenantId }
    });
    if (!branch) throw new AppError('Branch not found', 404);
    return branch;
  },

  async createBranch(data: CreateBranchDTO, tenantId: string) {
    // 1. Get Tenant's Subscription Plan limits
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: { plan: true }
    });

    if (!tenant) throw new AppError('Tenant not found', 404);

    // 2. Count existing ACTIVE branches
    const activeBranchesCount = await prisma.branch.count({
      where: { tenantId, status: 'ACTIVE' }
    });

    // 3. Check limit
    if (activeBranchesCount >= tenant.plan.maxBranches) {
      throw new AppError(`Cannot create new branch. Your current plan allows a maximum of ${tenant.plan.maxBranches} branches.`, 403);
    }

    // 4. Create branch
    return prisma.branch.create({
      data: {
        ...data,
        tenantId,
        isMainBranch: false, // New branches are never main by default
      }
    });
  },

  async updateBranch(id: string, data: UpdateBranchDTO, tenantId: string) {
    await this.getBranchById(id, tenantId); // verify ownership and existence

    return prisma.branch.update({
      where: { id },
      data,
    });
  },

  async deleteBranch(id: string, tenantId: string) {
    const branch = await this.getBranchById(id, tenantId);

    if (branch.isMainBranch) {
      throw new AppError('Cannot delete the Main Branch. Please set another branch as main first.', 400);
    }

    // Soft delete or status change is usually preferred in POS, but here we do actual delete or status INACTIVE
    // Let's do actual delete. In a real system, you'd check for existing orders.
    // For now, if Prisma relation constraints fail (e.g. branch has orders), it throws a 500 which is caught.
    return prisma.branch.delete({ where: { id } });
  },

  async setMainBranch(id: string, tenantId: string) {
    await this.getBranchById(id, tenantId); // Verify branch exists and belongs to tenant

    // Use a transaction to set all branches to false, and the target to true
    return prisma.$transaction(async (tx) => {
      // Set all to false
      await tx.branch.updateMany({
        where: { tenantId },
        data: { isMainBranch: false }
      });

      // Set target to true
      const updatedMain = await tx.branch.update({
        where: { id },
        data: { isMainBranch: true }
      });

      return updatedMain;
    });
  }
};
