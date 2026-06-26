import { Router } from 'express';
import { getAllPlans, getPlanById, createPlan, updatePlan, deletePlan } from '../controllers/plan.controller';
import { validate } from '../middlewares/validate.middleware';
import { requireAuth } from '../middlewares/auth.middleware';
import { requireSuperAdmin } from '../middlewares/rbac.middleware';
import { createPlanSchema, updatePlanSchema } from '../schemas/plan.schema';

const router = Router();

// Public / Authenticated endpoints (anyone can see available plans)
router.get('/', getAllPlans);
router.get('/:id', getPlanById);

// Protected endpoints (only Superadmins can modify plans)
router.use(requireAuth, requireSuperAdmin);
router.post('/', validate(createPlanSchema), createPlan);
router.put('/:id', validate(updatePlanSchema), updatePlan);
router.delete('/:id', deletePlan);

export default router;
