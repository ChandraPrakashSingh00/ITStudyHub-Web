import { Router } from 'express';
import { protect, optionalAuth, staffOnly } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimits.js';
import {
  listQuizzes,
  getQuiz,
  checkAnswer,
  submitAttempt,
  myAttempts,
  generateQuizDraft,
  createQuiz,
  updateQuiz,
  deleteQuiz,
} from '../controllers/quizController.js';

const router = Router();

router.route('/').get(optionalAuth, listQuizzes).post(staffOnly, createQuiz);
router.post('/generate', staffOnly, aiLimiter, generateQuizDraft);
router.route('/:id').get(protect, getQuiz).patch(staffOnly, updateQuiz).delete(staffOnly, deleteQuiz);
router.post('/:id/check', protect, checkAnswer);
router.route('/:id/attempts').get(protect, myAttempts).post(protect, submitAttempt);

export default router;
