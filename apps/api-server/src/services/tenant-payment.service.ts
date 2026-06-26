import { prisma } from '@sass-pos/database';
import { AppError } from '../utils/AppError';
import { NotificationService } from './notification.service';
import { AuditService } from './audit.service';

export const TenantPaymentService = {
  async submitPayment(tenantId: string, data: any, userId: string) {
    const plan = await prisma.subscriptionPlan.findUnique({ where: { id: data.planId } });
    if (!plan) throw new AppError('Plan not found', 404);

    const payment = await prisma.tenantPayment.create({
      data: {
        tenantId,
        planId: data.planId,
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        transactionId: data.transactionId,
        screenshotUrl: data.screenshotUrl,
        status: 'PENDING',
      }
    });

    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });

    // Send global notification to superadmins
    await NotificationService.sendNotification({
      title: 'New Payment Verification Request',
      message: `Shop '${tenant?.companyName}' has submitted a payment of ${data.amount} for the ${plan.name} plan.`,
      type: 'PAYMENT_SUBMITTED'
    });

    return payment;
  },

  async getPendingPayments() {
    return prisma.tenantPayment.findMany({
      where: { status: 'PENDING' },
      include: {
        tenant: true,
        plan: true
      },
      orderBy: { createdAt: 'asc' }
    });
  },

  async verifyPayment(paymentId: string, data: { status: 'COMPLETED' | 'REJECTED'; adminNote?: string }, adminUserId: string) {
    const payment = await prisma.tenantPayment.findUnique({ 
      where: { id: paymentId },
      include: { plan: true, tenant: true }
    });
    if (!payment) throw new AppError('Payment not found', 404);
    if (payment.status !== 'PENDING') throw new AppError('Payment has already been processed', 400);

    return prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.tenantPayment.update({
        where: { id: paymentId },
        data: {
          status: data.status,
          adminNote: data.adminNote,
        }
      });

      if (data.status === 'COMPLETED') {
        // Calculate new plan expiration (extend by billing cycle)
        let newExpiry = payment.tenant.planExpiresAt ? new Date(payment.tenant.planExpiresAt) : new Date();
        if (newExpiry < new Date()) newExpiry = new Date(); // If already expired, start from today

        if (payment.plan.billingCycle === 'YEARLY') {
          newExpiry.setFullYear(newExpiry.getFullYear() + 1);
        } else {
          newExpiry.setMonth(newExpiry.getMonth() + 1);
        }

        await tx.tenant.update({
          where: { id: payment.tenantId },
          data: {
            planId: payment.planId,
            status: 'ACTIVE',
            planExpiresAt: newExpiry,
          }
        });

        // Notify tenant owner
        await NotificationService.sendNotification({
          tenantId: payment.tenantId,
          title: 'Payment Verified',
          message: `Your payment was verified. Your plan has been upgraded to ${payment.plan.name}.`,
          type: 'PAYMENT_VERIFIED'
        });
      } else if (data.status === 'REJECTED') {
        // Notify tenant owner
        await NotificationService.sendNotification({
          tenantId: payment.tenantId,
          title: 'Payment Rejected',
          message: `Your payment verification failed. Note: ${data.adminNote}`,
          type: 'PAYMENT_REJECTED'
        });
      }

      await AuditService.logAction({
        tenantId: null, // Global superadmin action
        userId: adminUserId,
        action: 'VERIFY_PAYMENT',
        entityType: 'TENANT_PAYMENT',
        entityId: paymentId,
        newValues: { status: data.status, adminNote: data.adminNote }
      });

      return updatedPayment;
    });
  }
};
