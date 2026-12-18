// Smaller route groups: bookmarks, notifications, notices, reports, leaderboard, recommendations,
// interview questions, blog, contact, site stats and search
import { Router } from 'express';
import { protect, optionalAuth, staffOnly } from '../middleware/auth.js';
import { contactLimiter } from '../middleware/rateLimits.js';
import { listBookmarks, listBookmarkIds, addBookmark, removeBookmark } from '../controllers/bookmarkController.js';
import {
  listNotifications,
  unreadCount,
  markRead,
  markAllRead,
  clearRead,
} from '../controllers/notificationController.js';
import { listNotices, getNotice, createNotice, updateNotice, deleteNotice } from '../controllers/noticeController.js';
import { createReport, listReports, updateReport } from '../controllers/reportController.js';
import { getLeaderboard } from '../controllers/leaderboardController.js';
import { getRecommendations } from '../controllers/recommendationController.js';
import {
  listQuestions,
  topicCounts,
  getQuestion,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} from '../controllers/interviewController.js';
import { listPosts, getPost, createPost, updatePost, deletePost } from '../controllers/blogController.js';
import { sendMessage, listMessages, updateMessage, deleteMessage } from '../controllers/contactController.js';
import { getSiteStats, search } from '../controllers/siteController.js';

export const bookmarkRoutes = Router()
  .use(protect)
  .get('/', listBookmarks)
  .get('/ids', listBookmarkIds)
  .post('/:resourceId', addBookmark)
  .delete('/:resourceId', removeBookmark);

export const notificationRoutes = Router()
  .use(protect)
  .get('/', listNotifications)
  .delete('/', clearRead)
  .get('/unread-count', unreadCount)
  .patch('/read-all', markAllRead)
  .patch('/:id/read', markRead);

export const noticeRoutes = Router()
  .get('/', listNotices)
  .post('/', staffOnly, createNotice)
  .get('/:id', getNotice)
  .patch('/:id', staffOnly, updateNotice)
  .delete('/:id', staffOnly, deleteNotice);

export const reportRoutes = Router()
  .post('/', protect, createReport)
  .get('/', staffOnly, listReports)
  .patch('/:id', staffOnly, updateReport);

export const leaderboardRoutes = Router().get('/', protect, getLeaderboard);
export const recommendationRoutes = Router().get('/', protect, getRecommendations);

export const interviewRoutes = Router()
  .get('/', optionalAuth, listQuestions)
  .get('/topics', topicCounts)
  .post('/', staffOnly, createQuestion)
  .get('/:id', optionalAuth, getQuestion)
  .patch('/:id', staffOnly, updateQuestion)
  .delete('/:id', staffOnly, deleteQuestion);

export const blogRoutes = Router()
  .get('/', optionalAuth, listPosts)
  .post('/', staffOnly, createPost)
  .get('/:slug', optionalAuth, getPost)
  .patch('/:id', staffOnly, updatePost)
  .delete('/:id', staffOnly, deletePost);

export const contactRoutes = Router()
  .post('/', contactLimiter, optionalAuth, sendMessage)
  .get('/', staffOnly, listMessages)
  .patch('/:id', staffOnly, updateMessage)
  .delete('/:id', staffOnly, deleteMessage);

export const siteRoutes = Router().get('/stats', getSiteStats).get('/search', optionalAuth, search);
