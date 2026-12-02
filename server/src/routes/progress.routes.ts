import { Router } from 'express';
import { ProgressController } from '../controllers/progressController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/', ProgressController.getProgress);
router.post('/', ProgressController.updateStatus);
router.patch('/:questionId', ProgressController.patchProgress);

export default router;

