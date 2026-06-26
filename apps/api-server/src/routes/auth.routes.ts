import { Router } from 'express';
import { sendOtp, verifyOtp, register, login, logout, refresh, resetPassword, posLogin } from '../controllers/auth.controller';
import { validate } from '../middlewares/validate.middleware';
import { requireAuth } from '../middlewares/auth.middleware';
import { sendOtpSchema, verifyOtpSchema, registerSchema, loginSchema, resetPasswordSchema, posLoginSchema } from '../schemas/auth.schema';

const router = Router();

router.post('/send-otp', validate(sendOtpSchema), sendOtp);
router.post('/verify-otp', validate(verifyOtpSchema), verifyOtp);
router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/pos-login', validate(posLoginSchema), posLogin);
router.post('/reset-password', validate(resetPasswordSchema), resetPassword);
router.post('/refresh', refresh);
router.post('/logout', requireAuth, logout);

export default router;
