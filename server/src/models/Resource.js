import mongoose from 'mongoose';
import { PLAN_TIERS } from '../utils/plans.js';

// notes = study notes, paper = previous year question paper, tutorial = tutorial / link / video
export const RESOURCE_TYPES = ['notes', 'paper', 'tutorial'];

const fileSchema = new mongoose.Schema(
  {
    filename: String, // stored name, see middleware/upload.js
    originalName: String,
    mimetype: String,
    size: Number,
  },
  { _id: false }
);

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [150, 'Title can be at most 150 characters'],
    },
    description: { type: String, trim: true, maxlength: 2000 },
    type: {
      type: String,
      required: [true, 'Type is required'],
      enum: { values: RESOURCE_TYPES, message: `Type must be one of: ${RESOURCE_TYPES.join(', ')}` },
    },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: [true, 'Subject is required'] },
    year: { type: Number, min: [1990, 'Invalid year'], max: [2100, 'Invalid year'] }, // for previous year papers
    url: { type: String, trim: true, match: [/^https?:\/\//i, 'URL must start with http:// or https://'] },
    file: fileSchema,
    // Notes written on the site (Markdown). Not loaded in lists: GET /resources/:id returns it.
    content: { type: String, maxlength: [100000, 'Notes can be at most 100,000 characters'], select: false },
    hasContent: { type: Boolean, default: false },
    readingMinutes: Number,
    access: { type: String, enum: { values: PLAN_TIERS, message: 'Access must be free, pro or premium' }, default: 'free' }, // plan needed to open it
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    views: { type: Number, default: 0 },
    ratingAvg: { type: Number, default: 0 }, // 1-5, one decimal; kept in sync from Rating
    ratingCount: { type: Number, default: 0 },
    aiSummary: { text: String, generatedAt: Date }, // cached AI summary of the uploaded file
  },
  { timestamps: true, id: false, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

resourceSchema.virtual('fileUrl').get(function () {
  return this.file?.filename ? `/uploads/${this.file.filename}` : undefined;
});

resourceSchema.pre('validate', function () {
  // content is not selected by default, so only recount when it was set or changed
  if (this.isModified('content')) {
    const text = (this.content ?? '').trim();
    this.content = text || undefined;
    this.hasContent = Boolean(text);
    this.readingMinutes = text ? Math.max(1, Math.ceil(text.split(/\s+/).length / 200)) : undefined;
  }
  if (!this.url && !this.file?.filename && !this.hasContent) {
    this.invalidate('url', 'Provide a file, a URL or written notes');
  }
});

resourceSchema.index({ subject: 1, type: 1, createdAt: -1 });
resourceSchema.index({ views: -1 });
resourceSchema.index({ ratingAvg: -1, ratingCount: -1 });

export default mongoose.model('Resource', resourceSchema);
