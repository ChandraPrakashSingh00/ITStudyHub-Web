import mongoose from 'mongoose';
import { PLAN_TIERS } from '../utils/plans.js';

export const PAYMENT_STATUSES = ['created', 'paid', 'failed'];

// One plan purchase. Created with the Razorpay order, marked paid once the payment is verified.
// The plan's price and length are copied in, so later price changes do not affect it.
const paymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    plan: { type: String, enum: PLAN_TIERS, required: true },
    planName: String,
    amount: { type: Number, required: true }, // paise (₹1 = 100)
    currency: { type: String, default: 'INR' },
    durationDays: { type: Number, required: true },
    status: { type: String, enum: PAYMENT_STATUSES, default: 'created' },
    orderId: { type: String, required: true, unique: true }, // Razorpay order id, or manual_<id> for plans given by an admin
    paymentId: String, // Razorpay payment id
    receipt: String,
    method: String, // upi, card, netbanking, wallet... or "manual"
    paidAt: Date,
    startsAt: Date,
    expiresAt: Date,
    error: { type: String, maxlength: 300 },
    grantedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // admin who gave the plan by hand
  },
  { timestamps: true }
);

paymentSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Payment', paymentSchema);
