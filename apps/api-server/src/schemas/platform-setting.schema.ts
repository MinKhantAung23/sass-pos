import { z } from 'zod';

export const upsertPlatformSettingSchema = z.object({
  body: z.object({
    privacyPolicy: z.string().optional().nullable(),
    termsOfService: z.string().optional().nullable(),
  }),
});

export type UpsertPlatformSettingDTO = z.infer<typeof upsertPlatformSettingSchema>['body'];
