import { Router } from 'express';
import { staffOnly } from '../middleware/auth.js';
import {
  listSubjects,
  getSubject,
  createSubject,
  updateSubject,
  deleteSubject,
} from '../controllers/subjectController.js';

const router = Router();

router.route('/').get(listSubjects).post(staffOnly, createSubject);
router.route('/:id').get(getSubject).patch(staffOnly, updateSubject).delete(staffOnly, deleteSubject);

export default router;
