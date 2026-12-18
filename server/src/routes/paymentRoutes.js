import { Router } from 'express';
import { protect, optionalAuth, adminOnly } from '../middleware/auth.js';
import { paymentLimiter } from '../middleware/rateLimits.js';
import { listPlans, updatePlan, createOrder, verifyPayment, paymentFailed, webhook, myPayments } from '../controllers/paymentController.js';

export const planRoutes = Router().get('/', optionalAuth, listPlans).patch('/:key', adminOnly, updatePlan);

export const paymentRoutes = Router()
  .post('/webhook', webhook)
  .post('/order', protect, paymentLimiter, createOrder)
  .post('/verify', protect, verifyPayment)
  .post('/failed', protect, paymentFailed)
  .get('/mine', protect, myPayments);
