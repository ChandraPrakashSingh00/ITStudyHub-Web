import mongoose from 'mongoose';

// One star rating (1-5) per user per resource. Resource.ratingAvg / ratingCount are worked out from these.
const ratingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resource: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', required: true },
    value: { type: Number, required: true, min: 1, max: 5 },
  },
  { timestamps: true }
);

ratingSchema.index({ user: 1, resource: 1 }, { unique: true });
ratingSchema.index({ resource: 1 });

// Recalculates the average shown on the resource
ratingSchema.statics.refresh = async function (resourceId) {
  const [row] = await this.aggregate([
    { $match: { resource: new mongoose.Types.ObjectId(String(resourceId)) } },
    { $group: { _id: null, avg: { $avg: '$value' }, count: { $sum: 1 } } },
  ]);
  const ratingAvg = row ? Math.round(row.avg * 10) / 10 : 0;
  const ratingCount = row?.count || 0;
  await mongoose.model('Resource').updateOne({ _id: resourceId }, { ratingAvg, ratingCount });
  return { ratingAvg, ratingCount };
};

export default mongoose.model('Rating', ratingSchema);
