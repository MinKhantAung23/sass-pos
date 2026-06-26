import { Router } from 'express';
import { getSettings, upsertSettings } from '../controllers/platform-setting.controller';
import { validate } from '../middlewares/validate.middleware';
import { requireAuth } from '../middlewares/auth.middleware';
import { requireSuperAdmin } from '../middlewares/rbac.middleware';
import { upsertPlatformSettingSchema } from '../schemas/platform-setting.schema';

const router = Router();

// Publicly accessible to view policies (e.g. for sign up page)
router.get('/', getSettings);

// Only Superadmin can update them
router.put('/', requireAuth, requireSuperAdmin, validate(upsertPlatformSettingSchema), upsertSettings);

export default router;
