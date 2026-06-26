import { prisma } from '@sass-pos/database';

export interface AuditLogData {
  tenantId?: string | null;
  userId?: string | null;
  action: string; // e.g. 'CREATE', 'UPDATE', 'DELETE', 'LOGIN'
  entityType: string; // e.g. 'USER', 'PRODUCT', 'ORDER'
  entityId: string;
  oldValues?: any;
  newValues?: any;
  ipAddress?: string | null;
}

export const AuditService = {
  async logAction(data: AuditLogData) {
    try {
      await prisma.auditLog.create({
        data: {
          tenantId: data.tenantId || null,
          userId: data.userId || null,
          action: data.action,
          entityType: data.entityType,
          entityId: data.entityId,
          oldValues: data.oldValues ? JSON.stringify(data.oldValues) : null,
          newValues: data.newValues ? JSON.stringify(data.newValues) : null,
          ipAddress: data.ipAddress || null,
        }
      });
    } catch (error) {
      console.error('Failed to write audit log:', error);
      // We usually don't throw here to avoid failing the main business transaction,
      // but in a critical system, we might want to.
    }
  },

  async getLogs(tenantId?: string | null) {
    return prisma.auditLog.findMany({
      where: {
        tenantId: tenantId === undefined ? undefined : tenantId
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100 // Limit for performance, in a real app add pagination
    });
  }
};
