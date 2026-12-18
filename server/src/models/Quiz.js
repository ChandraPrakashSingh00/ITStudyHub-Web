import mongoose from 'mongoose';
import { PLAN_TIERS } from '../utils/plans.js';

export const NEGATIVE_MARKING = [0, 0.25, 0.33, 0.5, 1];
export const DIFFICULTIES = ['easy', 'medium', 'hard'];

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true,
    maxlength: 1000,
  },
  options: {
    type: [{ type: String, trim: true, maxlength: 300 }],
    validate: {
      validator: (arr) => arr.length >= 2 && arr.length <= 6 && arr.every((o) => o && o.length > 0),
      message: 'Each question needs 2 to 6 non-empty options',
    },
  },
  correctAnswer: {
    type: Number,
    required: [true, 'correctAnswer (option index) is required'],
    validate: {
      validator: function (v) {
        return Number.isInteger(v) && v >= 0 && v < this.options.length;
      },
      message: 'correctAnswer must be the index of one of the options (0 = first option)',
    },
  },
  explanation: { type: String, trim: true, maxlength: 1000 },
});

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
      maxlength: [150, 'Title can be at most 150 characters'],
    },
    description: { type: String, trim: true, maxlength: 1000 },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: [true, 'Subject is required'] },
    difficulty: { type: String, enum: DIFFICULTIES, default: 'medium' },
    durationMinutes: { type: Number, min: 1, max: 180 },
    questions: {
      type: [questionSchema],
      validate: {
        validator: (arr) => arr.length > 0,
        message: 'A quiz needs at least one question',
      },
    },
    access: { type: String, enum: { values: PLAN_TIERS, message: 'Access must be free, pro or premium' }, default: 'free' }, // plan needed to open it
    // Settings
    shuffleQuestions: { type: Boolean, default: false },
    shuffleOptions: { type: Boolean, default: false },
    allowPractice: { type: Boolean, default: true }, // practice mode: instant feedback, nothing saved
    negativeMarking: {
      type: Number,
      default: 0,
      enum: { values: NEGATIVE_MARKING, message: `Negative marking must be one of: ${NEGATIVE_MARKING.join(', ')}` },
    }, // marks deducted per wrong answer
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

quizSchema.index({ subject: 1, createdAt: -1 });

export default mongoose.model('Quiz', quizSchema);
