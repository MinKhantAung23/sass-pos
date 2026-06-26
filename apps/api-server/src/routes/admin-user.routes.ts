import { Router } from 'express';
import { getAllAdmins, getAdminById, createAdmin, updateAdmin, deleteAdmin } from '../controllers/admin-user.controller';
import { validate } from '../middlewares/validate.middleware';
import { requireAuth } from '../middlewares/auth.middleware';
import { requireSuperAdmin } from '../middlewares/rbac.middleware';
import { createAdminUserSchema, updateAdminUserSchema } from '../schemas/admin-user.schema';

const router = Router();

// Only Superadmin can manage other admins
router.use(requireAuth, requireSuperAdmin);

router.get('/', getAllAdmins);
router.get('/:id', getAdminById);
router.post('/', validate(createAdminUserSchema), createAdmin);
router.put('/:id', validate(updateAdminUserSchema), updateAdmin);
router.delete('/:id', deleteAdmin);

export default router;
