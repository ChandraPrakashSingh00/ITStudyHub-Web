import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { getMyProgress, listCompleted, markComplete, unmarkComplete } from '../controllers/progressController.js';

const router = Router();

router.use(protect);
router.get('/me', getMyProgress);
router.get('/completed', listCompleted);
router.route('/resources/:resourceId').post(markComplete).delete(unmarkComplete);

export default router;
