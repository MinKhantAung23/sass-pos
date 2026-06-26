import { prisma } from '@sass-pos/database';
import { AppError } from '../utils/AppError';

export const SessionService = {
  async getActiveSessions(tenantId: string) {
    return prisma.userSession.findMany({
      where: {
        isRevoked: false,
        expiresAt: { gt: new Date() },
        user: { tenantId }
      },
      include: {
        user: { select: { id: true, name: true, email: true, role: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  },

  async revokeSession(sessionId: string, tenantId: string) {
    // First, verify the session belongs to a user of this tenant
    const session = await prisma.userSession.findFirst({
      where: { id: sessionId, user: { tenantId } }
    });

    if (!session) throw new AppError('Session not found or unauthorized', 404);

    return prisma.userSession.update({
      where: { id: sessionId },
      data: { isRevoked: true }
    });
  }
};
