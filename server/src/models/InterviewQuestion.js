import mongoose from 'mongoose';
import { DIFFICULTIES } from './Quiz.js';
import { PLAN_TIERS } from '../utils/plans.js';

export const INTERVIEW_TOPICS = ['dsa', 'programming', 'web', 'database', 'os-networks', 'hr'];

// A common interview question with a model answer (Markdown)
const interviewQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, 'Question is required'],
      trim: true,
      maxlength: [300, 'Question can be at most 300 characters'],
    },
    answer: {
      type: String,
      required: [true, 'Answer is required'],
      trim: true,
      maxlength: [10000, 'Answer can be at most 10000 characters'],
    },
    topic: {
      type: String,
      required: [true, 'Topic is required'],
      enum: { values: INTERVIEW_TOPICS, message: `Topic must be one of: ${INTERVIEW_TOPICS.join(', ')}` },
    },
    difficulty: {
      type: String,
      default: 'medium',
      enum: { values: DIFFICULTIES, message: `Difficulty must be one of: ${DIFFICULTIES.join(', ')}` },
    },
    tags: {
      type: [{ type: String, trim: true, lowercase: true, maxlength: 30 }],
      validate: [(v) => v.length <= 5, 'At most 5 tags'],
    },
    access: { type: String, enum: { values: PLAN_TIERS, message: 'Access must be free, pro or premium' }, default: 'free' }, // plan needed to see the answer
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

interviewQuestionSchema.index({ topic: 1, createdAt: -1 });

export default mongoose.model('InterviewQuestion', interviewQuestionSchema);
