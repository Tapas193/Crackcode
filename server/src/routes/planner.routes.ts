import { Router } from 'express';
import { PlannerController } from '../controllers/plannerController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.post('/', PlannerController.createPlan);
router.get('/', PlannerController.getPlans);
router.get('/:id', PlannerController.getPlanById);
router.patch('/:id/tasks/:taskId', PlannerController.updateTask);
router.post('/:id/reschedule-overdue', PlannerController.rescheduleOverdue);

export default router;

