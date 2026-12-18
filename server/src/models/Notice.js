import mongoose from 'mongoose';

// Announcements from teachers / admins (exam dates, holidays, new material...). Body is Markdown.
const noticeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [150, 'Title can be at most 150 characters'],
    },
    body: {
      type: String,
      required: [true, 'Notice text is required'],
      trim: true,
      maxlength: [5000, 'Notice can be at most 5000 characters'],
    },
    pinned: { type: Boolean, default: false },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

noticeSchema.index({ pinned: -1, createdAt: -1 });

export default mongoose.model('Notice', noticeSchema);
