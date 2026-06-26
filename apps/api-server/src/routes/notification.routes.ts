import { Router } from 'express';
import { getMyNotifications, markAsRead } from '../controllers/notification.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.use(requireAuth);

router.get('/', getMyNotifications);
router.put('/:id/read', markAsRead);

export default router;
