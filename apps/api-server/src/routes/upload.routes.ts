import { Router } from 'express';
import { uploadImage } from '../controllers/upload.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { upload } from '../middlewares/upload.middleware';

const router = Router();

// Require auth for uploads
router.use(requireAuth);

router.post('/', upload.single('image'), uploadImage);

export default router;
