import { z } from 'zod';

export const submitPaymentSchema = z.object({
  body: z.object({
    planId: z.string().uuid('Invalid plan ID'),
    amount: z.number().positive('Amount must be positive'),
    paymentMethod: z.string().min(1, 'Payment method required'),
    transactionId: z.string().length(6, 'Transaction ID must be exactly 6 characters'),
    screenshotUrl: z.string().url('Invalid screenshot URL').optional(),
  })
});

export const verifyPaymentSchema = z.object({
  body: z.object({
    status: z.enum(['COMPLETED', 'REJECTED']),
    adminNote: z.string().optional(),
  })
});
