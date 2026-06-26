import { Router } from 'express';
import { getAllAddOns, getAddOnById, createAddOn, updateAddOn, deleteAddOn } from '../controllers/addon.controller';
import { validate } from '../middlewares/validate.middleware';
import { requireAuth } from '../middlewares/auth.middleware';
import { requireSuperAdmin } from '../middlewares/rbac.middleware';
import { createAddOnSchema, updateAddOnSchema } from '../schemas/addon.schema';

const router = Router();

// Public / Authenticated endpoints
router.get('/', getAllAddOns);
router.get('/:id', getAddOnById);

// Protected endpoints (only Superadmins can modify add-ons)
router.use(requireAuth, requireSuperAdmin);
router.post('/', validate(createAddOnSchema), createAddOn);
router.put('/:id', validate(updateAddOnSchema), updateAddOn);
router.delete('/:id', deleteAddOn);

export default router;
