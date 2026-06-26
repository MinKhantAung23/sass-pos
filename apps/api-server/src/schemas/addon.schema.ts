import { z } from 'zod';

export const createAddOnSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name is required'),
    code: z.string().min(2, 'Code is required').toUpperCase(),
    price: z.number().min(0, 'Price must be non-negative'),
  }),
});

export const updateAddOnSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    code: z.string().min(2).toUpperCase().optional(),
    price: z.number().min(0).optional(),
  }),
});

export type CreateAddOnDTO = z.infer<typeof createAddOnSchema>['body'];
export type UpdateAddOnDTO = z.infer<typeof updateAddOnSchema>['body'];
