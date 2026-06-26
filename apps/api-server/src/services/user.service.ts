import { prisma } from '@sass-pos/database';
import bcrypt from 'bcryptjs';
import { CreateUserDTO, UpdateUserDTO } from '../schemas/user.schema';
import { AppError } from '../utils/AppError';

export const UserService = {
  async getAllUsers(tenantId: string) {
    return prisma.user.findMany({
      where: { tenantId },
      include: {
        role: true,
        defaultBranch: true,
        userBranches: { include: { branch: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  },

  async getUserById(id: string, tenantId: string) {
    const user = await prisma.user.findFirst({
      where: { id, tenantId },
      include: {
        role: true,
        defaultBranch: true,
        userBranches: { include: { branch: true } }
      }
    });
    if (!user) throw new AppError('User not found', 404);
    return user;
  },

  async createUser(data: CreateUserDTO, tenantId: string) {
    // 1. Check Tenant's Subscription Plan limits
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: { plan: true }
    });

    if (!tenant) throw new AppError('Tenant not found', 404);

    const activeUsersCount = await prisma.user.count({
      where: { tenantId, status: 'ACTIVE' }
    });

    if (activeUsersCount >= tenant.plan.maxUsers) {
      throw new AppError(`Cannot create new user. Your current plan allows a maximum of ${tenant.plan.maxUsers} users.`, 403);
    }

    // 2. Check if email is uniquely registered in the entire system
    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) {
      throw new AppError('This email is already registered in the system', 400);
    }

    // 3. Hash the password & pinCode (if provided)
    const passwordHash = await bcrypt.hash(data.password, 12);
    let pinCodeHash = null;
    if (data.pinCode) {
      pinCodeHash = await bcrypt.hash(data.pinCode, 12);
    }

    // 4. Ensure defaultBranchId is inside branchIds array for consistency
    const branchIdsSet = new Set(data.branchIds);
    branchIdsSet.add(data.defaultBranchId);
    const finalBranchIds = Array.from(branchIdsSet);

    // 5. Create user and UserBranch records in a transaction
    return prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name: data.name,
          email: data.email,
          passwordHash,
          pinCodeHash,
          phone: data.phone,
          roleId: data.roleId,
          tenantId,
          defaultBranchId: data.defaultBranchId,
        }
      });

      if (finalBranchIds.length > 0) {
        await tx.userBranch.createMany({
          data: finalBranchIds.map(branchId => ({
            userId: newUser.id,
            branchId
          }))
        });
      }

      return newUser;
    });
  },

  async updateUser(id: string, data: UpdateUserDTO, tenantId: string) {
    await this.getUserById(id, tenantId); // verify existence and ownership

    const { branchIds, pinCode, ...userData } = data;
    
    let pinCodeHash = undefined;
    if (pinCode) {
      pinCodeHash = await bcrypt.hash(pinCode, 12);
    }

    return prisma.$transaction(async (tx) => {
      // Update basic user data
      const updatedUser = await tx.user.update({
        where: { id },
        data: {
          ...userData,
          ...(pinCodeHash ? { pinCodeHash } : {}),
        },
      });

      // If branchIds are provided, re-sync UserBranch records
      if (branchIds) {
        // Ensure default branch is included in the new access list
        const currentDefaultBranch = updatedUser.defaultBranchId;
        const branchIdsSet = new Set(branchIds);
        if (currentDefaultBranch) branchIdsSet.add(currentDefaultBranch);
        
        await tx.userBranch.deleteMany({ where: { userId: id } });
        
        await tx.userBranch.createMany({
          data: Array.from(branchIdsSet).map(branchId => ({
            userId: id,
            branchId
          }))
        });
      }

      return updatedUser;
    });
  },

  async deleteUser(id: string, tenantId: string, requestorId: string) {
    const user = await this.getUserById(id, tenantId);

    if (id === requestorId) {
      throw new AppError('You cannot delete your own account', 400);
    }

    if (user.role.name === 'OWNER') {
      // Find how many owners exist
      const ownerCount = await prisma.user.count({
        where: { tenantId, status: 'ACTIVE', role: { name: 'OWNER' } }
      });
      if (ownerCount <= 1) {
        throw new AppError('Cannot delete the only OWNER of the tenant', 400);
      }
    }

    // Soft Delete and Revoke Sessions
    return prisma.$transaction(async (tx) => {
      await tx.userSession.updateMany({
        where: { userId: id, isRevoked: false },
        data: { isRevoked: true }
      });

      return tx.user.update({
        where: { id },
        data: { status: 'INACTIVE', deletedAt: new Date() }
      });
    });
  },

  async forcePasswordReset(userId: string, data: { newPassword: string; newPinCode?: string }, requestorTenantId: string | null) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new AppError('User not found', 404);

    // If requestor is not a superadmin (tenantId !== null), ensure they are in the same tenant
    if (requestorTenantId !== null && user.tenantId !== requestorTenantId) {
      throw new AppError('Forbidden: You can only reset passwords for users in your own tenant', 403);
    }

    const passwordHash = await bcrypt.hash(data.newPassword, 12);
    let pinCodeHash = user.pinCodeHash;

    if (data.newPinCode) {
      pinCodeHash = await bcrypt.hash(data.newPinCode, 12);
    }

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash, pinCodeHash }
    });

    // Revoke all sessions for security
    await prisma.userSession.updateMany({
      where: { userId, isRevoked: false },
      data: { isRevoked: true }
    });

    return true;
  }
};
