import mongoose from 'mongoose';
import { PLAN_TIERS } from '../utils/plans.js';

// The three plans shown on the pricing page. Admins edit the name, price, length and feature list;
// the key (free / pro / premium) decides what the plan unlocks.
const planSchema = new mongoose.Schema(
  {
    key: { type: String, enum: PLAN_TIERS, required: true, unique: true },
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: [30, 'Name can be at most 30 characters'] },
    tagline: { type: String, trim: true, maxlength: [100, 'Tagline can be at most 100 characters'] },
    price: {
      type: Number,
      default: 0,
      min: [0, 'Price cannot be negative'],
      max: [100000, 'Price can be at most ₹1,00,000'],
      validate: [Number.isInteger, 'Price must be a whole number of rupees'],
    }, // rupees
    durationDays: {
      type: Number,
      default: 30,
      min: [1, 'Length must be 1-730 days'],
      max: [730, 'Length must be 1-730 days'],
      validate: [Number.isInteger, 'Length must be a whole number of days'],
    },
    features: {
      type: [{ type: String, trim: true, maxlength: [120, 'Each feature can be at most 120 characters'] }],
      validate: [(v) => v.length <= 12, 'At most 12 features'],
    },
    highlight: { type: Boolean, default: false }, // "Most popular" ribbon
    active: { type: Boolean, default: true }, // inactive paid plans are hidden and cannot be bought
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

planSchema.pre('validate', function () {
  if (this.key === 'free') {
    this.price = 0;
    this.active = true;
  } else if (this.price < 1) {
    this.invalidate('price', 'A paid plan must cost at least ₹1');
  }
});

export const DEFAULT_PLANS = [
  {
    key: 'free',
    name: 'Free',
    tagline: 'Everything you need to start studying',
    price: 0,
    durationDays: 30,
    order: 1,
    features: [
      'Read all free notes and tutorials online',
      'Free quizzes with instant results',
      'Doubt forum and interview questions',
      'Progress dashboard, streaks and leaderboard',
    ],
  },
  {
    key: 'pro',
    name: 'Pro',
    tagline: 'For serious exam preparation',
    price: 99,
    durationDays: 30,
    order: 2,
    highlight: true,
    features: [
      'Everything in Free',
      'Practice papers for every subject',
      'AI helper: notes summaries and doubt answers',
      'Pro notes and quizzes from your teachers',
    ],
  },
  {
    key: 'premium',
    name: 'Premium',
    tagline: 'The most help, for placements and exams',
    price: 199,
    durationDays: 30,
    order: 3,
    features: [
      'Everything in Pro',
      'Answers to hard placement interview questions',
      '3x more AI helper requests every hour',
      'Priority replies to your messages',
    ],
  },
];

// Creates any of the three plans that are missing (never changes existing ones)
planSchema.statics.ensureDefaults = async function () {
  await Promise.all(
    DEFAULT_PLANS.map((plan) => this.updateOne({ key: plan.key }, { $setOnInsert: plan }, { upsert: true }))
  );
};

export default mongoose.model('Plan', planSchema);
