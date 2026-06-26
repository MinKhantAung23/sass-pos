import { Router } from 'express';
import { getAllDevices, getDeviceById, createDevice, updateDevice, deleteDevice } from '../controllers/pos-device.controller';
import { validate } from '../middlewares/validate.middleware';
import { requireAuth } from '../middlewares/auth.middleware';
import { requireTenantOwner } from '../middlewares/rbac.middleware';
import { createPosDeviceSchema, updatePosDeviceSchema } from '../schemas/pos-device.schema';

const router = Router();

// Only Tenant Owners can manage POS hardware devices
router.use(requireAuth, requireTenantOwner);

router.get('/', getAllDevices);
router.get('/:id', getDeviceById);
router.post('/', validate(createPosDeviceSchema), createDevice);
router.put('/:id', validate(updatePosDeviceSchema), updateDevice);
router.delete('/:id', deleteDevice);

export default router;
