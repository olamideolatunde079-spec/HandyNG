import { Router } from 'express';
import { requireArtisan, requireAuth } from '../middleware/requireAuth';
import { documentUpload } from '../middleware/upload';
import { validate } from '../validators/profile.validator';
import { submitVerificationSchema } from '../validators/verification.validator';
import {
  getMyVerificationStatusHandler,
  submitVerificationHandler,
} from '../controllers/verification.controller';

const router: Router = Router();

router.use(requireAuth, requireArtisan);
router.post(
  '/',
  documentUpload.single('document'),
  validate(submitVerificationSchema),
  submitVerificationHandler
);
router.get('/status', getMyVerificationStatusHandler);

export default router;