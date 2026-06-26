import { prisma } from '@sass-pos/database';
import { CreateRoleDTO, UpdateRoleDTO, AssignPermissionsDTO } from '../schemas/role.schema';
import { AppError } from '../utils/AppError';

export const RoleService = {
  async getAllRoles(tenantId: string | null) {
    return prisma.role.findMany({
      where: { tenantId },
      include: { permissions: { include: { permission: true } } },
      orderBy: { createdAt: 'asc' }
    });
  },

  async getRoleById(id: string, tenantId: string | null) {
    const role = await prisma.role.findFirst({
      where: { id, tenantId },
      include: { permissions: { include: { permission: true } } }
    });
    if (!role) throw new AppError('Role not found', 404);
    return role;
  },

  async createRole(data: CreateRoleDTO, tenantId: string | null) {
    const existing = await prisma.role.findFirst({
      where: { name: data.name, tenantId }
    });
    if (existing) throw new AppError('A role with this name already exists', 400);

    return prisma.role.create({
      data: {
        ...data,
        tenantId,
      }
    });
  },

  async updateRole(id: string, data: UpdateRoleDTO, tenantId: string | null) {
    await this.getRoleById(id, tenantId); // Ensure it belongs to tenant

    if (data.name) {
      const existing = await prisma.role.findFirst({
        where: { name: data.name, tenantId }
      });
      if (existing && existing.id !== id) {
        throw new AppError('A role with this name already exists', 400);
      }
    }

    return prisma.role.update({
      where: { id },
      data,
    });
  },

  async deleteRole(id: string, tenantId: string | null) {
    const role = await this.getRoleById(id, tenantId);

    if (role.name === 'OWNER') {
      throw new AppError('Cannot delete the OWNER role', 403);
    }

    // Check if role is assigned to users
    const usersCount = await prisma.user.count({ where: { roleId: id } });
    if (usersCount > 0) {
      throw new AppError('Cannot delete role. It is currently assigned to one or more users.', 400);
    }

    // Prisma relation handles cascading deletes if configured, 
    // otherwise manually delete role_permissions first.
    // Our schema doesn't have onDelete: Cascade for role_permissions, so we delete them manually:
    await prisma.rolePermission.deleteMany({ where: { roleId: id } });

    return prisma.role.delete({ where: { id } });
  },

  async assignPermissions(id: string, data: AssignPermissionsDTO, tenantId: string | null) {
    await this.getRoleById(id, tenantId);

    // Verify all permissionIds exist
    const validPermissions = await prisma.permission.findMany({
      where: { id: { in: data.permissionIds } }
    });
    if (validPermissions.length !== data.permissionIds.length) {
      throw new AppError('One or more permission IDs are invalid', 400);
    }

    // Delete existing permissions for this role and insert new ones
    // Use transaction for safety
    await prisma.$transaction([
      prisma.rolePermission.deleteMany({ where: { roleId: id } }),
      prisma.rolePermission.createMany({
        data: data.permissionIds.map(permissionId => ({
          roleId: id,
          permissionId,
        }))
      })
    ]);

    return this.getRoleById(id, tenantId);
  }
};
