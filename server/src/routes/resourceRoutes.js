import { Router } from 'express';
import { protect, optionalAuth, staffOnly } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimits.js';
import { requirePlan } from '../utils/plans.js';
import { uploadFile } from '../middleware/upload.js';
import {
  listResources,
  getResource,
  addView,
  getRating,
  rateResource,
  removeRating,
  getSummary,
  createSummary,
  createResource,
  updateResource,
  deleteResource,
} from '../controllers/resourceController.js';

const router = Router();

// staffOnly runs before uploadFile, so files from students are never saved
router.route('/').get(optionalAuth, listResources).post(staffOnly, uploadFile, createResource);
router
  .route('/:id')
  .get(optionalAuth, getResource)
  .patch(staffOnly, uploadFile, updateResource)
  .delete(staffOnly, deleteResource);
router.post('/:id/view', addView);
router.route('/:id/rating').get(optionalAuth, getRating).post(protect, rateResource).delete(protect, removeRating);
router.route('/:id/summary').get(optionalAuth, getSummary).post(protect, requirePlan('pro', 'The AI helper'), aiLimiter, createSummary);

export default router;
