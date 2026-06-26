import { z } from 'zod';

export const createPlanSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name is required'),
    price: z.number().min(0, 'Price must be positive'),
    maxBranches: z.number().int().min(1).optional(),
    maxUsers: z.number().int().min(1).optional(),
    maxProducts: z.number().int().min(1).optional(),
    billingCycle: z.enum(['MONTHLY', 'YEARLY']),
    allowImages: z.boolean().optional(),
    allowEmailReceipts: z.boolean().optional(),
  }),
});

export const updatePlanSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    price: z.number().min(0).optional(),
    maxBranches: z.number().int().min(1).optional(),
    maxUsers: z.number().int().min(1).optional(),
    maxProducts: z.number().int().min(1).optional(),
    billingCycle: z.enum(['MONTHLY', 'YEARLY']).optional(),
    allowImages: z.boolean().optional(),
    allowEmailReceipts: z.boolean().optional(),
  }),
});

export type CreatePlanDTO = z.infer<typeof createPlanSchema>['body'];
export type UpdatePlanDTO = z.infer<typeof updatePlanSchema>['body'];
