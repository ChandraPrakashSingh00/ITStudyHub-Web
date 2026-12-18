import mongoose from 'mongoose';
import { slugify } from '../utils/helpers.js';

const blogPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [150, 'Title can be at most 150 characters'],
    },
    slug: { type: String, unique: true, lowercase: true, trim: true }, // /blog/<slug>
    excerpt: { type: String, trim: true, maxlength: [300, 'Excerpt can be at most 300 characters'] },
    body: {
      type: String,
      required: [true, 'Post body is required'],
      maxlength: [50000, 'Post can be at most 50000 characters'],
    }, // Markdown
    tags: {
      type: [{ type: String, trim: true, lowercase: true, maxlength: 30 }],
      validate: [(v) => v.length <= 5, 'At most 5 tags'],
    },
    published: { type: Boolean, default: true }, // false = draft, only staff can see it
    publishedAt: Date,
    readingMinutes: { type: Number, default: 1 },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

blogPostSchema.pre('validate', async function () {
  if (this.title && (this.isModified('title') || !this.slug)) {
    // A unique slug: "my-post", then "my-post-2", "my-post-3"...
    const base = slugify(this.title) || 'post';
    let slug = base;
    for (let n = 2; await this.constructor.exists({ slug, _id: { $ne: this._id } }); n++) slug = `${base}-${n}`;
    this.slug = slug;
  }
  if (this.isModified('body') && this.body) {
    const words = this.body.split(/\s+/).filter(Boolean).length;
    this.readingMinutes = Math.max(1, Math.ceil(words / 200));
    if (!this.excerpt) {
      // First paragraph without Markdown symbols
      const firstPara = this.body.split(/\n\s*\n/).find((p) => p.trim() && !p.trim().startsWith('#')) || '';
      const plain = firstPara
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1') // [text](link) -> text
        .replace(/[#*_`>]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      this.excerpt = plain.length > 280 ? `${plain.slice(0, 279).replace(/\s+\S*$/, '')}…` : plain;
    }
  }
  if (this.published && !this.publishedAt) this.publishedAt = new Date();
});

blogPostSchema.index({ published: 1, publishedAt: -1 });

export default mongoose.model('BlogPost', blogPostSchema);
