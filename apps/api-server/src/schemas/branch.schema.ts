import { z } from 'zod';

export const createBranchSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Branch name is required'),
    branchCode: z.string().optional().nullable(),
    phone: z.string().optional().nullable(),
    addressLine: z.string().optional().nullable(),
    city: z.string().optional().nullable(),
    state: z.string().optional().nullable(),
    postalCode: z.string().optional().nullable(),
  }),
});

export const updateBranchSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    branchCode: z.string().optional().nullable(),
    phone: z.string().optional().nullable(),
    addressLine: z.string().optional().nullable(),
    city: z.string().optional().nullable(),
    state: z.string().optional().nullable(),
    postalCode: z.string().optional().nullable(),
    status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  }),
});

export type CreateBranchDTO = z.infer<typeof createBranchSchema>['body'];
export type UpdateBranchDTO = z.infer<typeof updateBranchSchema>['body'];
