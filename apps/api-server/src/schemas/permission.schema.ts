import { z } from 'zod';

export const createPermissionSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Permission name is required').regex(/^[a-z]+:[a-z_]+$/, 'Permission must follow resource:action format (e.g., product:create)'),
    description: z.string().optional(),
  }),
});

export const updatePermissionSchema = z.object({
  body: z.object({
    name: z.string().min(2).regex(/^[a-z]+:[a-z_]+$/).optional(),
    description: z.string().optional().nullable(),
  }),
});

export type CreatePermissionDTO = z.infer<typeof createPermissionSchema>['body'];
export type UpdatePermissionDTO = z.infer<typeof updatePermissionSchema>['body'];
