import { Router } from 'express';
import { getAllBranches, getBranchById, createBranch, updateBranch, deleteBranch, setMainBranch } from '../controllers/branch.controller';
import { validate } from '../middlewares/validate.middleware';
import { requireAuth } from '../middlewares/auth.middleware';
import { createBranchSchema, updateBranchSchema } from '../schemas/branch.schema';

const router = Router();

// Require auth for all branch endpoints (These are for Tenant Owners or Staff with permissions)
router.use(requireAuth);

router.get('/', getAllBranches);
router.get('/:id', getBranchById);
router.post('/', validate(createBranchSchema), createBranch);
router.put('/:id', validate(updateBranchSchema), updateBranch);
router.delete('/:id', deleteBranch);

// Custom endpoint to change the default/main shop
router.post('/:id/set-main', setMainBranch);

export default router;
