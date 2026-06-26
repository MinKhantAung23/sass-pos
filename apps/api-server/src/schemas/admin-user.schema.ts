import { z } from 'zod';

export const createAdminUserSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name is required'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    roleId: z.string().uuid('Invalid Role ID'),
  }),
});

export const updateAdminUserSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    roleId: z.string().uuid().optional(),
    status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  }),
});

export type CreateAdminUserDTO = z.infer<typeof createAdminUserSchema>['body'];
export type UpdateAdminUserDTO = z.infer<typeof updateAdminUserSchema>['body'];
