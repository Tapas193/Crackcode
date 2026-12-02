import { Router } from 'express';
import { AdminController } from '../controllers/adminController.js';
import { adminMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(adminMiddleware);

router.post('/sync-companies', AdminController.syncCompanies);
router.get('/sync-status', AdminController.getSyncStatus);
router.get('/sync-logs', AdminController.getSyncLogs);

export default router;

