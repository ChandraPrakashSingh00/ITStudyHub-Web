import ContactMessage, { MESSAGE_STATUSES } from '../models/ContactMessage.js';
import ApiError from '../utils/ApiError.js';
import { pick, getPagination, paginated } from '../utils/helpers.js';
import { notifyStaff, short } from '../utils/notify.js';
import { userTier } from '../utils/plans.js';
import { isStaff } from '../utils/roles.js';

// POST /api/contact   (public)  Body: { name, email, subject, message }
export async function sendMessage(req, res) {
  const data = pick(req.body, ['name', 'email', 'subject', 'message']);
  for (const key of Object.keys(data)) if (typeof data[key] !== 'string') delete data[key];

  const priority = Boolean(req.user) && !isStaff(req.user) && userTier(req.user) === 'premium';
  const msg = await ContactMessage.create({ ...data, user: req.user?._id, priority });
  await notifyStaff({
    type: 'contact',
    message: `${priority ? 'Priority message' : 'New message'} from ${short(msg.name, 40)}: ${short(msg.subject, 80)}`,
    link: '/admin/messages',
    actor: req.user?._id,
  });
  res.status(201).json({ message: 'Thanks for writing to us! We usually reply within two working days.' });
}

// GET /api/contact?status=new|read&page=   (staff)  Unread messages from Premium members come first
export async function listMessages(req, res) {
  const filter = {};
  if (req.query.status) filter.status = String(req.query.status);
  const sort = filter.status === 'new' ? { priority: -1, createdAt: -1 } : { createdAt: -1 };
  const pg = getPagination(req.query, 20);
  const [items, total, unread] = await Promise.all([
    ContactMessage.find(filter).sort(sort).skip(pg.skip).limit(pg.limit).populate('user', 'name role'),
    ContactMessage.countDocuments(filter),
    ContactMessage.countDocuments({ status: 'new' }),
  ]);
  res.json({ ...paginated(items, total, pg), unread });
}

// PATCH /api/contact/:id   (staff)  Body: { status: "new" | "read" }
export async function updateMessage(req, res) {
  const { status } = req.body ?? {};
  if (!MESSAGE_STATUSES.includes(status)) throw new ApiError(400, `Status must be one of: ${MESSAGE_STATUSES.join(', ')}`);
  const msg = await ContactMessage.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after' });
  if (!msg) throw new ApiError(404, 'Message not found');
  res.json(msg);
}

// DELETE /api/contact/:id   (staff)
export async function deleteMessage(req, res) {
  const msg = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!msg) throw new ApiError(404, 'Message not found');
  res.json({ message: 'Message deleted' });
}
