import { Router } from 'express';
import { adminOnly, staffOnly } from '../middleware/auth.js';
import {
  getStats,
  getAnalytics,
  listUsers,
  updateUserRole,
  deleteUser,
} from '../controllers/adminController.js';
import { listPayments, reviewPayment, grantPlan } from '../controllers/paymentController.js';

const router = Router();

// Teachers see the overview and analytics; only admins manage accounts
router.get('/stats', staffOnly, getStats);
router.get('/analytics', staffOnly, getAnalytics);
router.get('/users', adminOnly, listUsers);
router.patch('/users/:id/role', adminOnly, updateUserRole);
router.delete('/users/:id', adminOnly, deleteUser);
router.patch('/users/:id/plan', adminOnly, grantPlan);
router.get('/payments', adminOnly, listPayments);
router.patch('/payments/:id', adminOnly, reviewPayment);

export default router;
