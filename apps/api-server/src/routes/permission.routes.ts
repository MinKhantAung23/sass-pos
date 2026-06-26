import { Router } from 'express';
import { getAllPermissions, getPermissionById, createPermission, updatePermission, deletePermission } from '../controllers/permission.controller';
import { validate } from '../middlewares/validate.middleware';
import { requireAuth } from '../middlewares/auth.middleware';
import { requireSuperAdmin } from '../middlewares/rbac.middleware';
import { createPermissionSchema, updatePermissionSchema } from '../schemas/permission.schema';

const router = Router();

// Require auth for all routes
router.use(requireAuth);

// Anyone logged in (including Tenant Owners) can view available permissions to assign them
router.get('/', getAllPermissions);
router.get('/:id', getPermissionById);

// Only Superadmins can define new permissions or edit/delete them
router.use(requireSuperAdmin);
router.post('/', validate(createPermissionSchema), createPermission);
router.put('/:id', validate(updatePermissionSchema), updatePermission);
router.delete('/:id', deletePermission);

export default router;
