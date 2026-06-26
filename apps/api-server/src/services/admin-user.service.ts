import { prisma } from '@sass-pos/database';
import bcrypt from 'bcryptjs';
import { CreateAdminUserDTO, UpdateAdminUserDTO } from '../schemas/admin-user.schema';
import { AppError } from '../utils/AppError';

export const AdminUserService = {
  async getAllAdmins() {
    return prisma.user.findMany({
      where: { tenantId: null },
      include: { role: true },
      orderBy: { createdAt: 'desc' }
    });
  },

  async getAdminById(id: string) {
    const user = await prisma.user.findFirst({
      where: { id, tenantId: null },
      include: { role: true }
    });
    if (!user) throw new AppError('Admin user not found', 404);
    return user;
  },

  async createAdmin(data: CreateAdminUserDTO) {
    // 1. Verify role is global
    const role = await prisma.role.findFirst({ where: { id: data.roleId, tenantId: null } });
    if (!role) throw new AppError('Invalid Role: Must be a global role', 400);

    // 2. Check email uniqueness
    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) throw new AppError('Email already registered', 400);

    // 3. Hash
    const passwordHash = await bcrypt.hash(data.password, 12);

    // 4. Create global user (tenantId = null)
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        roleId: data.roleId,
        tenantId: null,
        defaultBranchId: null,
      }
    });
  },

  async updateAdmin(id: string, data: UpdateAdminUserDTO) {
    await this.getAdminById(id);

    if (data.roleId) {
      const role = await prisma.role.findFirst({ where: { id: data.roleId, tenantId: null } });
      if (!role) throw new AppError('Invalid Role: Must be a global role', 400);
    }

    return prisma.user.update({
      where: { id },
      data,
    });
  },

  async deleteAdmin(id: string, requestorId: string) {
    const user = await this.getAdminById(id);

    if (id === requestorId) {
      throw new AppError('Cannot delete your own account', 400);
    }

    if (user.role.name === 'SUPERADMIN') {
      const superAdminCount = await prisma.user.count({
        where: { tenantId: null, status: 'ACTIVE', role: { name: 'SUPERADMIN' } }
      });
      if (superAdminCount <= 1) {
        throw new AppError('Cannot delete the last remaining SUPERADMIN', 400);
      }
    }

    return prisma.user.update({
      where: { id },
      data: { status: 'INACTIVE', deletedAt: new Date() }
    });
  }
};
