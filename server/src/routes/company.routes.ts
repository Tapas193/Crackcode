import { Router } from 'express';
import { CompanyController } from '../controllers/companyController.js';
import { optionalAuthMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuthMiddleware, CompanyController.getCompanies);
router.get('/:slug', optionalAuthMiddleware, CompanyController.getCompanyBySlug);
router.get('/:slug/questions', optionalAuthMiddleware, CompanyController.getCompanyQuestions);

export default router;

