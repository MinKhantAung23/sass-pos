import { z } from 'zod';

export const upsertTenantSettingSchema = z.object({
  body: z.object({
    privacyPolicy: z.string().optional().nullable(),
    termsOfService: z.string().optional().nullable(),
    returnPolicy: z.string().optional().nullable(),
    socialLinksJson: z.string().optional().nullable(), // E.g., '{"facebook": "url"}'
  }),
});

export type UpsertTenantSettingDTO = z.infer<typeof upsertTenantSettingSchema>['body'];
