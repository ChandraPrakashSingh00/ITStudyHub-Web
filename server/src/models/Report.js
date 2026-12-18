import mongoose from 'mongoose';

export const REPORT_REASONS = ['spam', 'abusive', 'wrong', 'other'];
export const REPORT_STATUSES = ['open', 'resolved', 'dismissed'];

// A user flags a doubt or an answer for staff to review
const reportSchema = new mongoose.Schema(
  {
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: ['doubt', 'answer'], required: true },
    target: { type: mongoose.Schema.Types.ObjectId, required: true }, // doubt or answer id
    doubt: { type: mongoose.Schema.Types.ObjectId, ref: 'Doubt', required: true }, // for the link
    reason: {
      type: String,
      required: [true, 'Please choose a reason'],
      enum: { values: REPORT_REASONS, message: `Reason must be one of: ${REPORT_REASONS.join(', ')}` },
    },
    details: { type: String, trim: true, maxlength: [500, 'Details can be at most 500 characters'] },
    status: { type: String, enum: REPORT_STATUSES, default: 'open' },
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: Date,
  },
  { timestamps: true }
);

reportSchema.index({ reporter: 1, targetType: 1, target: 1 }, { unique: true });
reportSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Report', reportSchema);
