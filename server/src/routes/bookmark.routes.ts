import { Router } from 'express';
import { BookmarkController } from '../controllers/bookmarkController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/', BookmarkController.getBookmarks);
router.post('/', BookmarkController.toggleBookmark);
router.delete('/:questionId', BookmarkController.removeBookmark);

export default router;

