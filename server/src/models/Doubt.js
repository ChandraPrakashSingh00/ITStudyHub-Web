import mongoose from 'mongoose';

const doubtSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title can be at most 200 characters'],
    },
    body: {
      type: String,
      required: [true, 'Please describe your doubt'],
      trim: true,
      maxlength: [5000, 'Description can be at most 5000 characters'],
    },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
    tags: [{ type: String, trim: true, lowercase: true, maxlength: 30 }],
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['open', 'resolved'], default: 'open' },
    acceptedAnswer: { type: mongoose.Schema.Types.ObjectId, ref: 'Answer' },
    acceptedAt: Date, // when the answer was accepted (for leaderboard periods)
    aiAnswered: { type: Boolean, default: false }, // the AI helper can answer each doubt once
    answerCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

doubtSchema.index({ createdAt: -1 });
doubtSchema.index({ subject: 1, status: 1 });

export default mongoose.model('Doubt', doubtSchema);
