import { prisma } from '@sass-pos/database';

export const NotificationService = {
  async sendNotification(data: {
    tenantId?: string;
    userId?: string;
    title: string;
    message: string;
    type: string;
  }) {
    return prisma.notification.create({
      data: {
        tenantId: data.tenantId,
        userId: data.userId,
        title: data.title,
        message: data.message,
        type: data.type,
      }
    });
  },

  async getMyNotifications(userId: string, tenantId?: string) {
    // If Superadmin (tenantId is null), get global notifications
    const whereClause: any = tenantId 
      ? { tenantId } 
      : { tenantId: null };

    return prisma.notification.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      take: 50
    });
  },

  async markAsRead(notificationId: string) {
    return prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true }
    });
  }
};
