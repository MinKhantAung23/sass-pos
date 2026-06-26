import { prisma } from '@sass-pos/database';
import { CreatePermissionDTO, UpdatePermissionDTO } from '../schemas/permission.schema';
import { AppError } from '../utils/AppError';

export const PermissionService = {
  async getAllPermissions() {
    return prisma.permission.findMany({
      orderBy: { name: 'asc' }
    });
  },

  async getPermissionById(id: string) {
    const permission = await prisma.permission.findUnique({ where: { id } });
    if (!permission) throw new AppError('Permission not found', 404);
    return permission;
  },

  async createPermission(data: CreatePermissionDTO) {
    const existing = await prisma.permission.findUnique({ where: { name: data.name } });
    if (existing) throw new AppError('Permission with this name already exists', 400);

    return prisma.permission.create({ data });
  },

  async updatePermission(id: string, data: UpdatePermissionDTO) {
    await this.getPermissionById(id);

    if (data.name) {
      const existing = await prisma.permission.findUnique({ where: { name: data.name } });
      if (existing && existing.id !== id) {
        throw new AppError('Permission with this name already exists', 400);
      }
    }

    return prisma.permission.update({
      where: { id },
      data,
    });
  },

  async deletePermission(id: string) {
    await this.getPermissionById(id);
    
    // Check if permission is assigned to any roles
    const assignedCount = await prisma.rolePermission.count({ where: { permissionId: id } });
    if (assignedCount > 0) {
      throw new AppError('Cannot delete permission. It is currently assigned to one or more roles.', 400);
    }

    return prisma.permission.delete({ where: { id } });
  }
};
