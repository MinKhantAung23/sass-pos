import { z } from 'zod';

export const updateTenantSchema = z.object({
  body: z.object({
    companyName: z.string().min(2).optional(),
    businessEmail: z.string().email().optional(),
    businessPhone: z.string().optional().nullable(),
    logoUrl: z.string().url().optional().nullable(),
    currency: z.string().length(3, 'Currency must be a 3-letter code').optional(),
    timezone: z.string().optional(),
  }),
});

export type UpdateTenantDTO = z.infer<typeof updateTenantSchema>['body'];
