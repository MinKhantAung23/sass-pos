import { z } from 'zod';

export const createPosDeviceSchema = z.object({
  body: z.object({
    branchId: z.string().uuid('Invalid Branch ID'),
    deviceName: z.string().min(2, 'Device name is required'),
    deviceUuid: z.string().min(5, 'Device UUID is required'),
    deviceType: z.enum(['TABLET', 'DESKTOP', 'MOBILE']),
  }),
});

export const updatePosDeviceSchema = z.object({
  body: z.object({
    branchId: z.string().uuid().optional(),
    deviceName: z.string().min(2).optional(),
    deviceType: z.enum(['TABLET', 'DESKTOP', 'MOBILE']).optional(),
    isActive: z.boolean().optional(),
    status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  }),
});

export type CreatePosDeviceDTO = z.infer<typeof createPosDeviceSchema>['body'];
export type UpdatePosDeviceDTO = z.infer<typeof updatePosDeviceSchema>['body'];
