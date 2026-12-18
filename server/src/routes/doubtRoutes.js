import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimits.js';
import { requirePlan } from '../utils/plans.js';
import {
  listDoubts,
  getDoubt,
  createDoubt,
  updateDoubt,
  deleteDoubt,
  addAnswer,
  addAiAnswer,
  deleteAnswer,
  acceptAnswer,
  toggleUpvote,
} from '../controllers/doubtController.js';

const router = Router();

router.route('/').get(listDoubts).post(protect, createDoubt);
router.route('/:id').get(getDoubt).patch(protect, updateDoubt).delete(protect, deleteDoubt);

router.post('/:id/answers', protect, addAnswer);
router.post('/:id/ai-answer', protect, requirePlan('pro', 'The AI helper'), aiLimiter, addAiAnswer);
router.delete('/:id/answers/:answerId', protect, deleteAnswer);
router.patch('/:id/answers/:answerId/accept', protect, acceptAnswer);
router.post('/:id/answers/:answerId/upvote', protect, toggleUpvote);

export default router;
