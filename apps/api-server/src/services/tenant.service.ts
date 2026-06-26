import { prisma } from '@sass-pos/database';
import { UpdateTenantDTO } from '../schemas/tenant.schema';
import { AppError } from '../utils/AppError';
import { AuditService } from './audit.service';

export const TenantService = {
  async getAllTenants() {
    return prisma.tenant.findMany({
      orderBy: { createdAt: 'desc' },
      include: { plan: true } // Include subscription plan details
    });
  },

  async getAdminOverview() {
    return prisma.tenant.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        plan: true,
        _count: {
          select: {
            users: true,
            branches: true,
          }
        }
      }
    });
  },

  async updateTenantStatus(id: string, status: string, planExpiresAt?: Date, adminUserId?: string) {
    const data: any = { status };
    if (planExpiresAt !== undefined) {
      data.planExpiresAt = planExpiresAt;
    }
    
    const tenant = await prisma.tenant.update({
      where: { id },
      data
    });

    if (adminUserId) {
      await AuditService.logAction({
        tenantId: null, // Global superadmin action
        userId: adminUserId,
        action: 'UPDATE_TENANT_STATUS',
        entityType: 'TENANT',
        entityId: id,
        newValues: { status, planExpiresAt }
      });
    }

    return tenant;
  },

  async getTenantById(id: string) {
    const tenant = await prisma.tenant.findUnique({
      where: { id },
      include: { plan: true, settings: true }
    });
    if (!tenant) throw new AppError('Tenant not found', 404);
    return tenant;
  },

  async updateTenant(id: string, data: UpdateTenantDTO) {
    await this.getTenantById(id); // Verify existence

    if (data.businessEmail) {
      const existing = await prisma.tenant.findFirst({
        where: { businessEmail: data.businessEmail, id: { not: id } }
      });
      if (existing) throw new AppError('Business email is already in use by another tenant', 400);
    }

    return prisma.tenant.update({
      where: { id },
      data,
    });
  }
};
