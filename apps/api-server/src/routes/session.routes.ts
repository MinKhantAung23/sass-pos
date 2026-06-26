import { Router } from 'express';
import { getActiveSessions, revokeSession } from '../controllers/session.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { requireTenantOwner } from '../middlewares/rbac.middleware';

const router = Router();

// Only Tenant Owners can monitor and revoke sessions
router.use(requireAuth, requireTenantOwner);

router.get('/', getActiveSessions);
router.post('/:id/revoke', revokeSession);

export default router;
