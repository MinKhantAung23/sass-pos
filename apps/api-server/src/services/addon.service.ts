import { prisma } from '@sass-pos/database';
import { CreateAddOnDTO, UpdateAddOnDTO } from '../schemas/addon.schema';
import { AppError } from '../utils/AppError';

export const AddOnService = {
  async getAllAddOns() {
    return prisma.addOn.findMany({
      orderBy: { createdAt: 'desc' }
    });
  },

  async getAddOnById(id: string) {
    const addOn = await prisma.addOn.findUnique({ where: { id } });
    if (!addOn) throw new AppError('Add-On not found', 404);
    return addOn;
  },

  async createAddOn(data: CreateAddOnDTO) {
    const existing = await prisma.addOn.findUnique({ where: { code: data.code } });
    if (existing) throw new AppError('Add-On with this unique code already exists', 400);

    return prisma.addOn.create({ data });
  },

  async updateAddOn(id: string, data: UpdateAddOnDTO) {
    await this.getAddOnById(id); // Verify existence
    
    if (data.code) {
      const existing = await prisma.addOn.findUnique({ where: { code: data.code } });
      if (existing && existing.id !== id) {
        throw new AppError('Another Add-On with this code already exists', 400);
      }
    }

    return prisma.addOn.update({
      where: { id },
      data,
    });
  },

  async deleteAddOn(id: string) {
    await this.getAddOnById(id); // Verify existence
    
    // Ensure no tenants are actively using this add-on
    const tenantsCount = await prisma.tenantAddOn.count({ where: { addOnId: id } });
    if (tenantsCount > 0) {
      throw new AppError('Cannot delete Add-On. It is currently subscribed by one or more tenants.', 400);
    }
    
    return prisma.addOn.delete({ where: { id } });
  }
};
