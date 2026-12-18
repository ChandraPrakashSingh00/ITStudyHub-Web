import mongoose from 'mongoose';

export const MESSAGE_STATUSES = ['new', 'read'];

// A message sent from the Contact page
const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: [80, 'Name can be at most 80 characters'] },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      maxlength: 120,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [150, 'Subject can be at most 150 characters'],
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      minlength: [10, 'Message must be at least 10 characters'],
      maxlength: [5000, 'Message can be at most 5000 characters'],
    },
    status: { type: String, enum: MESSAGE_STATUSES, default: 'new' },
    priority: { type: Boolean, default: false }, // sent by a Premium member
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // set when the sender was logged in
  },
  { timestamps: true }
);

contactMessageSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('ContactMessage', contactMessageSchema);
