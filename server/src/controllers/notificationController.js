import Notification from '../models/Notification.js';
import ApiError from '../utils/ApiError.js';
import { getPagination, paginated } from '../utils/helpers.js';

// GET /api/notifications?unread=true&page=&limit=
export async function listNotifications(req, res) {
  const filter = { user: req.user._id };
  if (req.query.unread === 'true') filter.read = false;

  const pg = getPagination(req.query, 20);
  const [items, total, unread] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(pg.skip).limit(pg.limit).populate('actor', 'name'),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: req.user._id, read: false }),
  ]);
  res.json({ ...paginated(items, total, pg), unread });
}

// GET /api/notifications/unread-count  -> { count }  (polled by the navbar bell)
export async function unreadCount(req, res) {
  res.json({ count: await Notification.countDocuments({ user: req.user._id, read: false }) });
}

// PATCH /api/notifications/:id/read
export async function markRead(req, res) {
  const n = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { read: true },
    { returnDocument: 'after' }
  );
  if (!n) throw new ApiError(404, 'Notification not found');
  res.json(n);
}

// PATCH /api/notifications/read-all
export async function markAllRead(req, res) {
  const result = await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ updated: result.modifiedCount });
}

// DELETE /api/notifications  -> clears all my read notifications
export async function clearRead(req, res) {
  const result = await Notification.deleteMany({ user: req.user._id, read: true });
  res.json({ deleted: result.deletedCount });
}
