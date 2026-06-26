import { Router } from 'express';
import { submitPayment, getPendingPayments, verifyPayment } from '../controllers/tenant-payment.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { requireSuperAdmin, requireTenantOwner } from '../middlewares/rbac.middleware';
import { validate } from '../middlewares/validate.middleware';
import { submitPaymentSchema, verifyPaymentSchema } from '../schemas/payment.schema';

const router = Router();

router.use(requireAuth);

// Tenant Side
router.post('/submit', requireTenantOwner, validate(submitPaymentSchema), submitPayment);

// Superadmin Side
router.get('/admin', requireSuperAdmin, getPendingPayments);
router.put('/admin/:id/verify', requireSuperAdmin, validate(verifyPaymentSchema), verifyPayment);

export default router;
