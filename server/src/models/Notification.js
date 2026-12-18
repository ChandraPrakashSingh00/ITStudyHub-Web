import mongoose from 'mongoose';

export const NOTIFICATION_TYPES = ['answer', 'accepted', 'upvote', 'notice', 'report', 'ai-answer', 'contact', 'payment'];

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // who receives it
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    message: { type: String, required: true, maxlength: 300 },
    link: { type: String, maxlength: 200 }, // path inside the app, e.g. /doubts/<id>
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // who caused it
    read: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, read: 1 });

export default mongoose.model('Notification', notificationSchema);
