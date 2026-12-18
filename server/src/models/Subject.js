import mongoose from 'mongoose';
import ApiError from '../utils/ApiError.js';
import { slugify } from '../utils/helpers.js';

// Groups shown on the home page and in the Notes / Tutorials menus
export const SUBJECT_CATEGORIES = ['programming', 'web', 'cs', 'advanced', 'other'];

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      maxlength: [100, 'Subject name can be at most 100 characters'],
    },
    slug: { type: String, unique: true, lowercase: true, trim: true }, // used in URLs: /subjects/dbms
    code: { type: String, trim: true, uppercase: true, maxlength: 20 }, // e.g. CS301
    description: { type: String, trim: true, maxlength: 1000 },
    course: { type: String, trim: true, maxlength: 60 }, // e.g. BCA, B.Tech CSE
    semester: { type: Number, min: [1, 'Semester must be 1-10'], max: [10, 'Semester must be 1-10'] },
    category: {
      type: String,
      default: 'other',
      enum: { values: SUBJECT_CATEGORIES, message: `Category must be one of: ${SUBJECT_CATEGORIES.join(', ')}` },
    },
  },
  { timestamps: true }
);

subjectSchema.pre('validate', function () {
  if (this.name && (this.isModified('name') || !this.slug)) {
    this.slug = slugify(this.name);
  }
});

// Throws 400 if the subject id does not exist
subjectSchema.statics.ensureExists = async function (id) {
  if (!id) return;
  if (!(await this.exists({ _id: id }))) throw new ApiError(400, 'Subject not found');
};

export default mongoose.model('Subject', subjectSchema);
