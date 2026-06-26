import { Router } from 'express';
import { getAllRoles, getRoleById, createRole, updateRole, deleteRole, assignPermissions } from '../controllers/role.controller';
import { validate } from '../middlewares/validate.middleware';
import { requireAuth } from '../middlewares/auth.middleware';
import { createRoleSchema, updateRoleSchema, assignPermissionsSchema } from '../schemas/role.schema';

const router = Router();

// Require auth for all role endpoints
// These routes are scoped to the user's tenantId in the controller.
router.use(requireAuth);

router.get('/', getAllRoles);
router.get('/:id', getRoleById);
router.post('/', validate(createRoleSchema), createRole);
router.put('/:id', validate(updateRoleSchema), updateRole);
router.delete('/:id', deleteRole);
router.post('/:id/permissions', validate(assignPermissionsSchema), assignPermissions);

export default router;
