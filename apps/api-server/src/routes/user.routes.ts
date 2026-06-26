import { Router } from 'express';
import { getAllUsers, getUserById, createUser, updateUser, deleteUser, forcePasswordReset } from '../controllers/user.controller';
import { validate } from '../middlewares/validate.middleware';
import { requireAuth } from '../middlewares/auth.middleware';
import { requireTenantOwner } from '../middlewares/rbac.middleware';
import { createUserSchema, updateUserSchema, forcePasswordSchema } from '../schemas/user.schema';

const router = Router();

// Require auth and TenantOwner privileges for all user endpoints
router.use(requireAuth, requireTenantOwner);

router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.post('/', validate(createUserSchema), createUser);
router.put('/:id', validate(updateUserSchema), updateUser);
router.put('/:id/force-password', validate(forcePasswordSchema), forcePasswordReset);
router.delete('/:id', deleteUser);

export default router;
