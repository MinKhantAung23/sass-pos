import { z } from 'zod';

export const createRoleSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Role name is required').toUpperCase(),
    description: z.string().optional(),
  }),
});

export const updateRoleSchema = z.object({
  body: z.object({
    name: z.string().min(2).toUpperCase().optional(),
    description: z.string().optional().nullable(),
  }),
});

export const assignPermissionsSchema = z.object({
  body: z.object({
    permissionIds: z.array(z.string().uuid('Invalid permission ID')),
  }),
});

export type CreateRoleDTO = z.infer<typeof createRoleSchema>['body'];
export type UpdateRoleDTO = z.infer<typeof updateRoleSchema>['body'];
export type AssignPermissionsDTO = z.infer<typeof assignPermissionsSchema>['body'];
