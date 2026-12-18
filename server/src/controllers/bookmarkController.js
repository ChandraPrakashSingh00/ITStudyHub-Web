import Bookmark from '../models/Bookmark.js';
import Resource from '../models/Resource.js';
import ApiError from '../utils/ApiError.js';
import { lockResource } from '../utils/plans.js';

// GET /api/bookmarks  -> my saved resources, newest first
export async function listBookmarks(req, res) {
  const rows = await Bookmark.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(500)
    .populate({ path: 'resource', populate: { path: 'subject', select: 'name slug' } });
  res.json(
    rows
      .filter((b) => b.resource) // resource deleted meanwhile
      .map((b) => lockResource({ ...b.resource.toJSON(), savedAt: b.createdAt }, req.user))
  );
}

// GET /api/bookmarks/ids  -> ids of my saved resources (for the bookmark icons)
export async function listBookmarkIds(req, res) {
  const rows = await Bookmark.find({ user: req.user._id }).select('resource -_id').lean();
  res.json(rows.map((r) => r.resource));
}

// POST /api/bookmarks/:resourceId
export async function addBookmark(req, res) {
  if (!(await Resource.exists({ _id: req.params.resourceId }))) throw new ApiError(404, 'Resource not found');
  await Bookmark.updateOne(
    { user: req.user._id, resource: req.params.resourceId },
    { $setOnInsert: { createdAt: new Date() } },
    { upsert: true }
  );
  res.json({ resourceId: req.params.resourceId, saved: true });
}

// DELETE /api/bookmarks/:resourceId
export async function removeBookmark(req, res) {
  await Bookmark.deleteOne({ user: req.user._id, resource: req.params.resourceId });
  res.json({ resourceId: req.params.resourceId, saved: false });
}
