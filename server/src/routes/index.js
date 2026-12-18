import { Router } from 'express';
import authRoutes from './authRoutes.js';
import subjectRoutes from './subjectRoutes.js';
import resourceRoutes from './resourceRoutes.js';
import quizRoutes from './quizRoutes.js';
import doubtRoutes from './doubtRoutes.js';
import progressRoutes from './progressRoutes.js';
import adminRoutes from './adminRoutes.js';
import { planRoutes, paymentRoutes } from './paymentRoutes.js';
import {
  bookmarkRoutes,
  notificationRoutes,
  noticeRoutes,
  reportRoutes,
  leaderboardRoutes,
  recommendationRoutes,
  interviewRoutes,
  blogRoutes,
  contactRoutes,
  siteRoutes,
} from './featureRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/subjects', subjectRoutes);
router.use('/resources', resourceRoutes);
router.use('/quizzes', quizRoutes);
router.use('/doubts', doubtRoutes);
router.use('/progress', progressRoutes);
router.use('/bookmarks', bookmarkRoutes);
router.use('/notifications', notificationRoutes);
router.use('/notices', noticeRoutes);
router.use('/reports', reportRoutes);
router.use('/leaderboard', leaderboardRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/interview', interviewRoutes);
router.use('/blog', blogRoutes);
router.use('/contact', contactRoutes);
router.use('/plans', planRoutes);
router.use('/payments', paymentRoutes);
router.use('/admin', adminRoutes);
router.use('/', siteRoutes); // /api/stats, /api/search

export default router;
