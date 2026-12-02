import { Router } from 'express';
import authRoutes from './auth.routes.js';
import companyRoutes from './company.routes.js';
import questionRoutes from './question.routes.js';
import progressRoutes from './progress.routes.js';
import bookmarkRoutes from './bookmark.routes.js';
import plannerRoutes from './planner.routes.js';
import codeforcesRoutes from './codeforces.routes.js';
import adminRoutes from './admin.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/companies', companyRoutes);
router.use('/questions', questionRoutes);
router.use('/progress', progressRoutes);
router.use('/bookmarks', bookmarkRoutes);
router.use('/plans', plannerRoutes);
router.use('/codeforces', codeforcesRoutes);
router.use('/admin', adminRoutes);

export default router;

