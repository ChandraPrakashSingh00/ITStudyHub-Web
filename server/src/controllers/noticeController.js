import Notice from '../models/Notice.js';
import ApiError from '../utils/ApiError.js';
import { pick, getPagination, paginated } from '../utils/helpers.js';
import { notifyEveryone, short } from '../utils/notify.js';

const FIELDS = ['title', 'body', 'pinned'];
const AUTHOR = { path: 'author', select: 'name role' };

// GET /api/notices?page=&limit=   (public) -> pinned first, then newest
export async function listNotices(req, res) {
  const pg = getPagination(req.query, 10);
  const [items, total] = await Promise.all([
    Notice.find().sort({ pinned: -1, createdAt: -1 }).skip(pg.skip).limit(pg.limit).populate(AUTHOR),
    Notice.countDocuments(),
  ]);
  res.json(paginated(items, total, pg));
}

// GET /api/notices/:id
export async function getNotice(req, res) {
  const notice = await Notice.findById(req.params.id).populate(AUTHOR);
  if (!notice) throw new ApiError(404, 'Notice not found');
  res.json(notice);
}

// POST /api/notices   (staff)  Body: { title, body, pinned?, notify? }  notify defaults to true
export async function createNotice(req, res) {
  const notice = await Notice.create({ ...pick(req.body, FIELDS), author: req.user._id });
  if (req.body?.notify !== false) {
    await notifyEveryone({
      type: 'notice',
      message: `New notice: ${short(notice.title, 80)}`,
      link: `/notices#${notice._id}`,
      actor: req.user._id,
    });
  }
  await notice.populate(AUTHOR);
  res.status(201).json(notice);
}

// PATCH /api/notices/:id   (staff)
export async function updateNotice(req, res) {
  const notice = await Notice.findById(req.params.id);
  if (!notice) throw new ApiError(404, 'Notice not found');
  Object.assign(notice, pick(req.body, FIELDS));
  await notice.save();
  await notice.populate(AUTHOR);
  res.json(notice);
}

// DELETE /api/notices/:id   (staff)
export async function deleteNotice(req, res) {
  const notice = await Notice.findByIdAndDelete(req.params.id);
  if (!notice) throw new ApiError(404, 'Notice not found');
  res.json({ message: 'Notice deleted' });
}
