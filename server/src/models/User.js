import crypto from 'node:crypto';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ROLES } from '../utils/roles.js';
import { PLAN_TIERS, userTier } from '../utils/plans.js';

export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [60, 'Name can be at most 60 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      // Accounts created with "Sign in with Google" have no password until the user sets one
      required: [
        function () {
          return !this.googleId;
        },
        'Password is required',
      ],
      minlength: [6, 'Password must be at least 6 characters'],
      maxlength: [72, 'Password can be at most 72 characters'],
      select: false, // never returned by queries unless asked with .select('+password')
    },
    hasPassword: { type: Boolean, default: true },
    googleId: { type: String, index: { unique: true, sparse: true }, select: false },
    role: { type: String, enum: ROLES, default: 'student' },
    course: { type: String, trim: true, maxlength: 60 }, // e.g. BCA, MCA, B.Tech CSE
    semester: { type: Number, min: [1, 'Semester must be 1-10'], max: [10, 'Semester must be 1-10'] },

    emailVerified: { type: Boolean, default: false },
    emailVerifyToken: { type: String, select: false }, // sha256 of the token sent by email
    emailVerifyExpires: { type: Date, select: false },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    passwordChangedAt: Date, // tokens issued before this are rejected

    // Paid plan: counts until expiresAt, then the user is back on Free (see utils/plans.js)
    plan: {
      tier: { type: String, enum: PLAN_TIERS, default: 'free' },
      expiresAt: Date,
    },

    // Daily study streak. lastActiveDate is a YYYY-MM-DD string in APP_TIMEZONE.
    streak: {
      current: { type: Number, default: 0 },
      longest: { type: Number, default: 0 },
      lastActiveDate: String,
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (this.isNew || this.isModified('password')) this.hasPassword = Boolean(this.password);
  if (!this.isModified('password') || !this.password) return;
  this.password = await bcrypt.hash(this.password, 10);
  // 1 s earlier so a token signed right after this save is still valid (JWT iat is in whole seconds)
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
});

userSchema.methods.comparePassword = function (candidate) {
  if (!this.password) return Promise.resolve(false);
  return bcrypt.compare(candidate, this.password);
};

// Creates a random token for an email link. Stores only its hash; returns the raw token.
const TOKEN_FIELDS = {
  verify: ['emailVerifyToken', 'emailVerifyExpires', 24 * 60 * 60 * 1000], // 24 hours
  reset: ['resetPasswordToken', 'resetPasswordExpires', 60 * 60 * 1000], // 1 hour
};
userSchema.methods.createEmailToken = function (kind) {
  const [tokenField, expiresField, ttl] = TOKEN_FIELDS[kind];
  const token = crypto.randomBytes(32).toString('hex');
  this[tokenField] = hashToken(token);
  this[expiresField] = new Date(Date.now() + ttl);
  return token;
};

userSchema.set('toJSON', {
  transform(doc, ret) {
    for (const key of [
      'password',
      'googleId',
      'emailVerifyToken',
      'emailVerifyExpires',
      'resetPasswordToken',
      'resetPasswordExpires',
      'passwordChangedAt',
      '__v',
    ]) {
      delete ret[key];
    }
    ret.planTier = userTier(doc); // the plan in force right now
    return ret;
  },
});

export default mongoose.model('User', userSchema);
