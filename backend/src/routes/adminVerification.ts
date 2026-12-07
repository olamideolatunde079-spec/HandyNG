import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/requireAuth';
import { validate } from '../validators/profile.validator';
import { reviewVerificationSchema } from '../validators/verification.validator';
import {
  getVerificationRequestHandler,
  listVerificationRequestsHandler,
  reviewVerificationRequestHandler,
} from '../controllers/verification.controller';

const router: Router = Router();

router.use(requireAuth, requireAdmin);
router.get('/', listVerificationRequestsHandler);
router.get('/:id', getVerificationRequestHandler);
router.patch('/:id', validate(reviewVerificationSchema), reviewVerificationRequestHandler);

export default router;