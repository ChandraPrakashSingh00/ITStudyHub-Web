import { rateLimit } from 'express-rate-limit';
import { userTier } from '../utils/plans.js';

const message = (text) => ({ message: text });

// Slow down password guessing and email spam: 30 tries per 15 minutes per IP
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: message('Too many attempts, please try again after 15 minutes'),
});

// AI requests cost money: AI_RATE_LIMIT per user per hour (default 20), three times that on Premium.
// Use after protect.
export const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: (req) => (Number(process.env.AI_RATE_LIMIT) || 20) * (userTier(req.user) === 'premium' ? 3 : 1),
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => `user:${req.user._id}`,
  message: message('You have used the AI helper a lot this hour, please try again later'),
});

// Starting a payment: 20 checkouts per hour per user. Use after protect.
export const paymentLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => `user:${req.user._id}`,
  message: message('Too many payment attempts, please try again in an hour'),
});

// Contact form: 5 messages per hour per IP
export const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: Number(process.env.CONTACT_RATE_LIMIT) || 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: message('You have sent several messages already, please try again in an hour'),
});
