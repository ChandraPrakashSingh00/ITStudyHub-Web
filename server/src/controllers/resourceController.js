import Resource from '../models/Resource.js';
import Subject from '../models/Subject.js';
import Progress from '../models/Progress.js';
import Bookmark from '../models/Bookmark.js';
import Rating from '../models/Rating.js';
import ApiError from '../utils/ApiError.js';
import { pick, searchRegex, getPagination, paginated } from '../utils/helpers.js';
import { isStaff } from '../utils/roles.js';
import { fileInfo, removeUploadedFile } from '../middleware/upload.js';
import { summarizeResource, canSummarize } from '../services/ai.js';
import { hasTier, lockResource, lockedMessage, previewOf } from '../utils/plans.js';

const FIELDS = ['title', 'description', 'type', 'subject', 'year', 'url', 'content', 'access'];
const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  popular: { views: -1, createdAt: -1 },
  rating: { ratingAvg: -1, ratingCount: -1, createdAt: -1 },
  title: { title: 1 },
};

// The summary text is fetched separately (GET /:id/summary); lists only say whether one exists
function withSummaryFlag(resource) {
  const obj = resource.toJSON();
  obj.hasSummary = Boolean(obj.aiSummary?.text);
  obj.canSummarize = canSummarize(resource);
  delete obj.aiSummary;
  return obj;
}

// GET /api/resources?subject=&category=&type=notes|paper|tutorial&year=&search=&sort=newest|oldest|popular|rating|title&page=&limit=
export async function listResources(req, res) {
  const { subject, category, type, year, search, sort } = req.query;
  const filter = {};
  if (subject) filter.subject = subject;
  else if (category) {
    const ids = await Subject.find({ category: String(category) }).distinct('_id');
    filter.subject = { $in: ids };
  }
  if (type) filter.type = type;
  if (year) filter.year = year;
  if (search) filter.$or = [{ title: searchRegex(search) }, { description: searchRegex(search) }];

  const pg = getPagination(req.query, 12);
  const [items, total] = await Promise.all([
    Resource.find(filter)
      .populate('subject', 'name slug code category')
      .sort(SORTS[sort] || SORTS.newest)
      .skip(pg.skip)
      .limit(pg.limit),
    Resource.countDocuments(filter),
  ]);

  // Logged-in users also get their own rating for each item
  const mine = new Map();
  if (req.user && items.length) {
    const rows = await Rating.find({ user: req.user._id, resource: { $in: items.map((r) => r._id) } }).select('resource value').lean();
    for (const row of rows) mine.set(String(row.resource), row.value);
  }
  const out = items.map((r) => {
    const obj = lockResource(withSummaryFlag(r), req.user); // items above the user's plan come without file, link or text
    if (req.user) obj.myRating = mine.get(String(r._id)) ?? null;
    return obj;
  });
  res.json(paginated(out, total, pg));
}

// GET /api/resources/:id  -> includes the written notes (content); logged-in users also get myRating.
// Above the user's plan: locked: true and only a short preview of the notes.
export async function getResource(req, res) {
  const resource = await Resource.findById(req.params.id).select('+content').populate('subject', 'name slug code category');
  if (!resource) throw new ApiError(404, 'Resource not found');
  const out = lockResource(withSummaryFlag(resource), req.user);
  if (out.locked && resource.hasContent) out.preview = previewOf(resource.content);
  if (req.user) {
    const mine = await Rating.findOne({ user: req.user._id, resource: resource._id }).select('value').lean();
    out.myRating = mine?.value ?? null;
  }
  res.json(out);
}

// POST /api/resources/:id/view  -> counts one open / download / preview
export async function addView(req, res) {
  const resource = await Resource.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { returnDocument: 'after' }).select('views');
  if (!resource) throw new ApiError(404, 'Resource not found');
  res.json({ views: resource.views });
}

// GET /api/resources/:id/rating  -> { ratingAvg, ratingCount, myRating }  (myRating only when logged in)
export async function getRating(req, res) {
  const resource = await Resource.findById(req.params.id).select('ratingAvg ratingCount');
  if (!resource) throw new ApiError(404, 'Resource not found');
  const mine = req.user ? await Rating.findOne({ user: req.user._id, resource: resource._id }).select('value').lean() : null;
  res.json({ ratingAvg: resource.ratingAvg, ratingCount: resource.ratingCount, myRating: mine?.value ?? null });
}

// POST /api/resources/:id/rating   (logged in)  Body: { value: 1-5 }  -> rating again changes your rating
export async function rateResource(req, res) {
  const value = req.body?.value;
  if (!Number.isInteger(value) || value < 1 || value > 5) throw new ApiError(400, 'Rating must be a whole number from 1 to 5');
  if (!(await Resource.exists({ _id: req.params.id }))) throw new ApiError(404, 'Resource not found');

  await Rating.updateOne({ user: req.user._id, resource: req.params.id }, { value }, { upsert: true });
  const totals = await Rating.refresh(req.params.id);
  res.json({ ...totals, myRating: value });
}

// DELETE /api/resources/:id/rating   (logged in) -> removes your rating
export async function removeRating(req, res) {
  await Rating.deleteOne({ user: req.user._id, resource: req.params.id });
  const totals = await Rating.refresh(req.params.id);
  res.json({ ...totals, myRating: null });
}

// GET /api/resources/:id/summary  -> the saved AI summary, or { summary: null }
export async function getSummary(req, res) {
  const resource = await Resource.findById(req.params.id).select('aiSummary access');
  if (!resource) throw new ApiError(404, 'Resource not found');
  if (!hasTier(req.user, resource.access)) throw new ApiError(402, lockedMessage(resource.access));
  res.json({ summary: resource.aiSummary?.text || null, generatedAt: resource.aiSummary?.generatedAt || null });
}

// POST /api/resources/:id/summary   (logged in) -> creates the AI summary once, then everyone reads the saved one.
// Staff can send { refresh: true } to create it again.
export async function createSummary(req, res) {
  const resource = await Resource.findById(req.params.id).select('+content');
  if (!resource) throw new ApiError(404, 'Resource not found');
  if (!hasTier(req.user, resource.access)) throw new ApiError(402, lockedMessage(resource.access));

  const refresh = req.body?.refresh === true && isStaff(req.user);
  if (resource.aiSummary?.text && !refresh) {
    return res.json({ summary: resource.aiSummary.text, generatedAt: resource.aiSummary.generatedAt, cached: true });
  }
  if (!resource.file?.filename && !resource.hasContent) throw new ApiError(400, 'AI summary works only for uploaded files and written notes, not links');

  const text = await summarizeResource(resource);
  resource.aiSummary = { text, generatedAt: new Date() };
  await resource.save();
  res.status(201).json({ summary: text, generatedAt: resource.aiSummary.generatedAt, cached: false });
}

// POST /api/resources   (staff)
// multipart/form-data with an optional "file" field, or plain JSON with a "url"
export async function createResource(req, res) {
  try {
    const data = pick(req.body, FIELDS);
    if (data.url === '') delete data.url;
    if (typeof data.content !== 'string') delete data.content;
    if (req.file) data.file = fileInfo(req.file);
    data.uploadedBy = req.user._id;

    await Subject.ensureExists(data.subject);
    const resource = await Resource.create(data);
    await resource.populate('subject', 'name slug');
    res.status(201).json(withSummaryFlag(resource));
  } catch (err) {
    if (req.file) await removeUploadedFile(req.file.filename);
    throw err;
  }
}

// PATCH /api/resources/:id   (staff)
// Send a new "file" to replace the old one, or removeFile=true to drop it (a url must then be set)
export async function updateResource(req, res) {
  try {
    const resource = await Resource.findById(req.params.id).select('+content');
    if (!resource) throw new ApiError(404, 'Resource not found');

    const data = pick(req.body, FIELDS);
    if (data.url === '') data.url = undefined;
    if (data.content !== undefined && typeof data.content !== 'string') delete data.content;
    if (data.content !== undefined && data.content !== (resource.content ?? '')) resource.aiSummary = undefined; // summary was for the old text
    if (data.subject) await Subject.ensureExists(data.subject);

    const oldSubject = String(resource.subject);
    const oldFile = resource.file?.filename;
    let fileToDelete = null;

    Object.assign(resource, data);
    if (req.file) {
      resource.file = fileInfo(req.file);
      resource.aiSummary = undefined; // summary was for the old file
      fileToDelete = oldFile;
    } else if (String(req.body?.removeFile) === 'true' && oldFile) {
      resource.file = undefined;
      resource.aiSummary = undefined;
      fileToDelete = oldFile;
    }

    await resource.save();
    if (fileToDelete) await removeUploadedFile(fileToDelete);
    if (String(resource.subject) !== oldSubject) {
      await Progress.updateMany({ resource: resource._id }, { subject: resource.subject });
    }

    await resource.populate('subject', 'name slug');
    res.json(withSummaryFlag(resource));
  } catch (err) {
    if (req.file) await removeUploadedFile(req.file.filename);
    throw err;
  }
}

// DELETE /api/resources/:id   (staff)
export async function deleteResource(req, res) {
  const resource = await Resource.findById(req.params.id);
  if (!resource) throw new ApiError(404, 'Resource not found');

  await resource.deleteOne();
  await Progress.deleteMany({ resource: resource._id });
  await Bookmark.deleteMany({ resource: resource._id });
  await Rating.deleteMany({ resource: resource._id });
  await removeUploadedFile(resource.file?.filename);
  res.json({ message: 'Resource deleted' });
}
