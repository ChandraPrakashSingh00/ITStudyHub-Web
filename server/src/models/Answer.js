import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema(
  {
    doubt: { type: mongoose.Schema.Types.ObjectId, ref: 'Doubt', required: true, index: true },
    body: {
      type: String,
      required: [true, 'Answer cannot be empty'],
      trim: true,
      maxlength: [20000, 'Answer can be at most 20000 characters'],
    },
    // Empty for answers written by the AI helper (isAI = true)
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [
        function () {
          return !this.isAI;
        },
        'Author is required',
      ],
    },
    isAI: { type: Boolean, default: false },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // user ids who upvoted
  },
  { timestamps: true }
);

answerSchema.index({ author: 1, createdAt: -1 });

export default mongoose.model('Answer', answerSchema);
