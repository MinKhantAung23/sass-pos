import { z } from 'zod';

export const createUserSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name is required'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    pinCode: z.string().length(4, 'PIN Code must be 4 digits').optional(),
    phone: z.string().optional().nullable(),
    roleId: z.string().uuid('Invalid Role ID'),
    defaultBranchId: z.string().uuid('Invalid Default Branch ID'),
    branchIds: z.array(z.string().uuid()).min(1, 'At least one branch access is required'),
  }),
});

export const updateUserSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    pinCode: z.string().length(4, 'PIN Code must be 4 digits').optional(),
    phone: z.string().optional().nullable(),
    roleId: z.string().uuid().optional(),
    defaultBranchId: z.string().uuid().optional(),
    branchIds: z.array(z.string().uuid()).optional(),
    status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  }),
});

export const forcePasswordSchema = z.object({
  body: z.object({
    newPassword: z.string().min(8, 'Password must be at least 8 characters'),
    newPinCode: z.string().length(4, 'PIN Code must be 4 digits').optional(),
  }),
});

export type CreateUserDTO = z.infer<typeof createUserSchema>['body'];
export type UpdateUserDTO = z.infer<typeof updateUserSchema>['body'];
export type ForcePasswordDTO = z.infer<typeof forcePasswordSchema>['body'];
