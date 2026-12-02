import { Router } from 'express';
import { CodeforcesController } from '../controllers/codeforcesController.js';
import { optionalAuthMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/verified', CodeforcesController.getVerified);
router.post('/suggest', optionalAuthMiddleware, CodeforcesController.suggestMapping);

// Admin review endpoints
router.get('/admin/submissions', adminMiddleware, CodeforcesController.getSubmissions);
router.patch('/admin/verify/:id', adminMiddleware, CodeforcesController.updateStatus);

export default router;

