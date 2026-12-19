import mongoose from 'mongoose';
import { PLAN_TIERS } from '../utils/plans.js';

// pending: a direct UPI payment whose UTR was sent in and that an admin still has to check
export const PAYMENT_STATUSES = ['created', 'pending', 'paid', 'failed'];

// One plan purchase. Created when the checkout opens, marked paid once Razorpay or an admin confirms the payment.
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
    orderId: { type: String, required: true, unique: true }, // Razorpay order id, upi_<id> for direct UPI, or manual_<id> for plans given by an admin
    paymentId: String, // Razorpay payment id, or the UTR of a direct UPI payment
    utr: { type: String, index: { unique: true, sparse: true } }, // one UTR pays for one plan; removed when the payment is rejected
    receipt: String, // for direct UPI also the note on the transfer, so it can be found in the bank statement
    method: String, // upi, card, netbanking, wallet... or "manual"
    submittedAt: Date, // when the student sent in the UTR
    paidAt: Date,
    startsAt: Date,
    expiresAt: Date,
    error: { type: String, maxlength: 300 },
    grantedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // admin who gave the plan by hand
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // admin who approved or rejected a direct UPI payment
  },
  { timestamps: true }
);

paymentSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Payment', paymentSchema);
