import { prisma } from '@sass-pos/database';
import { UpsertPlatformSettingDTO } from '../schemas/platform-setting.schema';

export const PlatformSettingService = {
  async getSettings() {
    // There's only ever one global setting. We return the first one.
    const setting = await prisma.platformSetting.findFirst();
    return setting;
  },

  async upsertSettings(data: UpsertPlatformSettingDTO) {
    const existing = await prisma.platformSetting.findFirst();

    if (existing) {
      return prisma.platformSetting.update({
        where: { id: existing.id },
        data,
      });
    } else {
      return prisma.platformSetting.create({
        data,
      });
    }
  }
};
