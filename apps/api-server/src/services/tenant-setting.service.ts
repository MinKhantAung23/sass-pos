import { prisma } from '@sass-pos/database';
import { UpsertTenantSettingDTO } from '../schemas/tenant-setting.schema';

export const TenantSettingService = {
  async getSettings(tenantId: string) {
    const setting = await prisma.tenantSetting.findUnique({
      where: { tenantId }
    });
    return setting;
  },

  async upsertSettings(data: UpsertTenantSettingDTO, tenantId: string) {
    // Prisma upsert requires unique id or unique field. We have unique tenantId.
    return prisma.tenantSetting.upsert({
      where: { tenantId },
      update: data,
      create: {
        ...data,
        tenantId,
      }
    });
  }
};
