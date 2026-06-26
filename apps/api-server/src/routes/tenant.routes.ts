import { Router } from 'express';
import { getAllTenants, getTenantById, updateTenant, getAdminOverview, updateTenantStatus } from '../controllers/tenant.controller';
import { validate } from '../middlewares/validate.middleware';
import { requireAuth } from '../middlewares/auth.middleware';
import { requireSuperAdmin, requireTenantOwner } from '../middlewares/rbac.middleware';
import { updateTenantSchema } from '../schemas/tenant.schema';

const router = Router();

// Require authentication for all tenant routes
router.use(requireAuth);

// Superadmin only: List all tenants
router.get('/', requireSuperAdmin, getAllTenants);
router.get('/admin/overview', requireSuperAdmin, getAdminOverview);
router.put('/admin/:id/status', requireSuperAdmin, updateTenantStatus);

// Superadmin OR Specific Tenant Owner: Get and Update
router.get('/:id', requireTenantOwner, getTenantById);
router.put('/:id', requireTenantOwner, validate(updateTenantSchema), updateTenant);

export default router;
