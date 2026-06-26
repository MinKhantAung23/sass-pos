import { prisma } from '@sass-pos/database';
import { AppError } from '../utils/AppError';
import bcrypt from 'bcryptjs';

export const UserProfileService = {
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
        role: { select: { id: true, name: true } },
        tenant: { select: { id: true, companyName: true } }
      }
    });
    if (!user) throw new AppError('User not found', 404);
    return user;
  },

  async updateProfile(userId: string, data: { name?: string; phone?: string }) {
    return prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, name: true, email: true, phone: true }
    });
  },

  async changePassword(userId: string, data: any) {
    const { oldPassword, newPassword } = data;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.passwordHash) throw new AppError('User not found', 404);

    const isMatch = await bcrypt.compare(oldPassword, user.passwordHash);
    if (!isMatch) throw new AppError('Incorrect old password', 400);

    const salt = await bcrypt.genSalt(10);
    const newPasswordHash = await bcrypt.hash(newPassword, salt);

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash }
    });

    // Optionally revoke all OTHER sessions here, but let's just revoke all to be perfectly secure
    // requiring them to log in again.
    await prisma.userSession.updateMany({
      where: { userId, isRevoked: false },
      data: { isRevoked: true }
    });
  }
};
