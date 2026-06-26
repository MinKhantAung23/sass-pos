import { Router } from 'express';
import { getMyProfile, updateMyProfile, changeMyPassword } from '../controllers/user-profile.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { updateProfileSchema, updatePasswordSchema } from '../schemas/user-profile.schema';

const router = Router();

router.use(requireAuth);

router.get('/me', getMyProfile);
router.put('/me', validate(updateProfileSchema), updateMyProfile);
router.put('/me/password', validate(updatePasswordSchema), changeMyPassword);

export default router;
