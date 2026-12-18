import mongoose from 'mongoose';

// One row = one student has completed one resource
const progressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resource: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true }, // copied from resource for fast per-subject stats
  completedAt: { type: Date, default: Date.now },
});

progressSchema.index({ user: 1, resource: 1 }, { unique: true });
progressSchema.index({ user: 1, subject: 1 });

export default mongoose.model('Progress', progressSchema);
