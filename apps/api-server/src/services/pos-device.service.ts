import { prisma } from '@sass-pos/database';
import { CreatePosDeviceDTO, UpdatePosDeviceDTO } from '../schemas/pos-device.schema';
import { AppError } from '../utils/AppError';

export const PosDeviceService = {
  async getAllDevices(tenantId: string) {
    return prisma.posDevice.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' }
    });
  },

  async getDeviceById(id: string, tenantId: string) {
    const device = await prisma.posDevice.findFirst({
      where: { id, tenantId }
    });
    if (!device) throw new AppError('POS device not found', 404);
    return device;
  },

  async createDevice(data: CreatePosDeviceDTO, tenantId: string) {
    // Check if device UUID is already registered in the system globally (hardware ID)
    const existing = await prisma.posDevice.findUnique({
      where: { deviceUuid: data.deviceUuid }
    });
    if (existing) throw new AppError('This Device UUID is already registered', 400);

    // Verify branch belongs to this tenant
    const branch = await prisma.branch.findFirst({ where: { id: data.branchId, tenantId } });
    if (!branch) throw new AppError('Invalid branch', 400);

    return prisma.posDevice.create({
      data: {
        ...data,
        tenantId,
      }
    });
  },

  async updateDevice(id: string, data: UpdatePosDeviceDTO, tenantId: string) {
    await this.getDeviceById(id, tenantId); // Verify ownership

    if (data.branchId) {
      const branch = await prisma.branch.findFirst({ where: { id: data.branchId, tenantId } });
      if (!branch) throw new AppError('Invalid branch', 400);
    }

    return prisma.posDevice.update({
      where: { id },
      data,
    });
  },

  async deleteDevice(id: string, tenantId: string) {
    await this.getDeviceById(id, tenantId);
    return prisma.posDevice.delete({
      where: { id }
    });
  }
};
