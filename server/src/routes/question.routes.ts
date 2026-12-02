import { Router } from 'express';
import { QuestionController } from '../controllers/questionController.js';
import { optionalAuthMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuthMiddleware, QuestionController.getQuestions);
router.get('/search', QuestionController.searchQuestions);
router.get('/:id', optionalAuthMiddleware, QuestionController.getQuestionById);

export default router;

