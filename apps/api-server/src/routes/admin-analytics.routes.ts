import { Router } from 'express';
import { getDashboardAnalytics } from '../controllers/admin-analytics.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { requireSuperAdmin } from '../middlewares/rbac.middleware';

const router = Router();

router.use(requireAuth);
router.use(requireSuperAdmin);

router.get('/', getDashboardAnalytics);

export default router;
