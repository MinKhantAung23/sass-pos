import { Router } from 'express';
import { getAuditLogs } from '../controllers/audit.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

// Endpoint for both Superadmins and Owners. The controller handles the data separation.
router.get('/', requireAuth, getAuditLogs);

export default router;
