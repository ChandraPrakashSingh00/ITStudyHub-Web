import InterviewQuestion, { INTERVIEW_TOPICS } from '../models/InterviewQuestion.js';
import ApiError from '../utils/ApiError.js';
import { pick, searchRegex, getPagination, paginated } from '../utils/helpers.js';
import { hasTier } from '../utils/plans.js';

// Questions above the user's plan are listed without their answer
function forUser(q, user) {
  const obj = q.toJSON();
  if (hasTier(user, obj.access)) return obj;
  delete obj.answer;
  return { ...obj, locked: true };
}

const FIELDS = ['question', 'answer', 'topic', 'difficulty', 'tags', 'access'];

function cleanTags(data) {
  if (data.tags !== undefined) {
    const list = Array.isArray(data.tags) ? data.tags : String(data.tags).split(',');
    data.tags = [...new Set(list.map((t) => String(t).trim().toLowerCase()).filter(Boolean))].slice(0, 5);
  }
  return data;
}

// GET /api/interview?topic=&difficulty=&search=&page=&limit=   (public)
export async function listQuestions(req, res) {
  const { topic, difficulty, search } = req.query;
  const filter = {};
  if (topic) filter.topic = String(topic);
  if (difficulty) filter.difficulty = String(difficulty);
  if (search) filter.$or = [{ question: searchRegex(search) }, { answer: searchRegex(search) }, { tags: String(search).toLowerCase() }];

  const pg = getPagination(req.query, 20);
  const [items, total] = await Promise.all([
    InterviewQuestion.find(filter).sort({ topic: 1, createdAt: 1 }).skip(pg.skip).limit(pg.limit).select('-createdBy'),
    InterviewQuestion.countDocuments(filter),
  ]);
  res.json(paginated(items.map((q) => forUser(q, req.user)), total, pg));
}

// GET /api/interview/topics  -> [{ topic, count }] for every topic (0 included)
export async function topicCounts(req, res) {
  const rows = await InterviewQuestion.aggregate([{ $group: { _id: '$topic', count: { $sum: 1 } } }]);
  const counts = new Map(rows.map((r) => [r._id, r.count]));
  res.json(INTERVIEW_TOPICS.map((topic) => ({ topic, count: counts.get(topic) || 0 })));
}

// GET /api/interview/:id
export async function getQuestion(req, res) {
  const q = await InterviewQuestion.findById(req.params.id).select('-createdBy');
  if (!q) throw new ApiError(404, 'Question not found');
  res.json(forUser(q, req.user));
}

// POST /api/interview   (staff)
export async function createQuestion(req, res) {
  const q = await InterviewQuestion.create({ ...cleanTags(pick(req.body, FIELDS)), createdBy: req.user._id });
  res.status(201).json(q);
}

// PATCH /api/interview/:id   (staff)
export async function updateQuestion(req, res) {
  const q = await InterviewQuestion.findById(req.params.id);
  if (!q) throw new ApiError(404, 'Question not found');
  Object.assign(q, cleanTags(pick(req.body, FIELDS)));
  await q.save();
  res.json(q);
}

// DELETE /api/interview/:id   (staff)
export async function deleteQuestion(req, res) {
  const q = await InterviewQuestion.findByIdAndDelete(req.params.id);
  if (!q) throw new ApiError(404, 'Question not found');
  res.json({ message: 'Question deleted' });
}
