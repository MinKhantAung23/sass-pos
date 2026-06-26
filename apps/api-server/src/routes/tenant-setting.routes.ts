import { Router } from 'express';
import { getSettings, upsertSettings } from '../controllers/tenant-setting.controller';
import { validate } from '../middlewares/validate.middleware';
import { requireAuth } from '../middlewares/auth.middleware';
import { requireTenantOwner } from '../middlewares/rbac.middleware';
import { upsertTenantSettingSchema } from '../schemas/tenant-setting.schema';

const router = Router();

// These endpoints are scoped to the authenticated tenant owner
router.use(requireAuth, requireTenantOwner);

router.get('/', getSettings);
router.put('/', validate(upsertTenantSettingSchema), upsertSettings);

export default router;
