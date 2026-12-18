import Doubt from '../models/Doubt.js';
import Answer from '../models/Answer.js';
import Subject from '../models/Subject.js';
import Report from '../models/Report.js';
import ApiError from '../utils/ApiError.js';
import { pick, searchRegex, getPagination, paginated } from '../utils/helpers.js';
import { isStaff } from '../utils/roles.js';
import { recordActivity } from '../utils/activity.js';
import { notify, short } from '../utils/notify.js';
import { answerDoubt } from '../services/ai.js';

const FIELDS = ['title', 'body', 'subject', 'tags'];
const AUTHOR = { path: 'author', select: 'name role' };
const SUBJECT = { path: 'subject', select: 'name slug' };
const MAX_ANSWER_LENGTH = 5000;

// Only the author, a teacher or an admin can change a post
function assertCanModify(doc, user) {
  if (isStaff(user)) return;
  if (!doc.author || !doc.author.equals(user._id)) {
    throw new ApiError(403, 'You can only change your own posts');
  }
}

// "sql, joins" or ["sql", "joins"] -> ["sql", "joins"] (max 5)
function normalizeTags(tags) {
  const list = Array.isArray(tags) ? tags : String(tags).split(',');
  return [...new Set(list.map((t) => String(t).trim().toLowerCase()).filter(Boolean))].slice(0, 5);
}

async function cleanDoubtInput(body) {
  const data = pick(body, FIELDS);
  if (data.tags !== undefined) data.tags = normalizeTags(data.tags);
  if (data.subject === '' || data.subject === null) data.subject = undefined;
  else if (data.subject) await Subject.ensureExists(data.subject);
  return data;
}

async function findDoubt(id) {
  const doubt = await Doubt.findById(id);
  if (!doubt) throw new ApiError(404, 'Doubt not found');
  return doubt;
}

async function findAnswerOfDoubt(doubtId, answerId) {
  const answer = await Answer.findOne({ _id: answerId, doubt: doubtId });
  if (!answer) throw new ApiError(404, 'Answer not found');
  return answer;
}

// Reports about removed posts need no more review
async function closeReportsFor(targetIds) {
  await Report.updateMany({ target: { $in: targetIds }, status: 'open' }, { status: 'resolved', resolvedAt: new Date() });
}

// GET /api/doubts?subject=&status=open|resolved&tag=&author=&search=&page=&limit=
export async function listDoubts(req, res) {
  const { subject, status, tag, author, search } = req.query;
  const filter = {};
  if (subject) filter.subject = subject;
  if (status) filter.status = status;
  if (tag) filter.tags = String(tag).toLowerCase();
  if (author) filter.author = author;
  if (search) filter.$or = [{ title: searchRegex(search) }, { body: searchRegex(search) }];

  const pg = getPagination(req.query, 10);
  const [items, total] = await Promise.all([
    Doubt.find(filter).populate(AUTHOR).populate(SUBJECT).sort({ createdAt: -1 }).skip(pg.skip).limit(pg.limit),
    Doubt.countDocuments(filter),
  ]);
  res.json(paginated(items, total, pg));
}

// GET /api/doubts/:id  -> doubt with all answers
export async function getDoubt(req, res) {
  const doubt = await Doubt.findById(req.params.id).populate(AUTHOR).populate(SUBJECT);
  if (!doubt) throw new ApiError(404, 'Doubt not found');

  const answers = await Answer.find({ doubt: doubt._id }).populate(AUTHOR).sort({ createdAt: 1 });
  res.json({ ...doubt.toJSON(), answers });
}

// POST /api/doubts   (logged in)
export async function createDoubt(req, res) {
  const data = await cleanDoubtInput(req.body);
  const doubt = await Doubt.create({ ...data, author: req.user._id });
  await recordActivity(req.user._id);
  await doubt.populate([AUTHOR, SUBJECT]);
  res.status(201).json(doubt);
}

// PATCH /api/doubts/:id   (author or staff)
export async function updateDoubt(req, res) {
  const doubt = await findDoubt(req.params.id);
  assertCanModify(doubt, req.user);

  Object.assign(doubt, await cleanDoubtInput(req.body));
  await doubt.save();
  await doubt.populate([AUTHOR, SUBJECT]);
  res.json(doubt);
}

// DELETE /api/doubts/:id   (author or staff) -> also deletes its answers
export async function deleteDoubt(req, res) {
  const doubt = await findDoubt(req.params.id);
  assertCanModify(doubt, req.user);

  const answerIds = (await Answer.find({ doubt: doubt._id }).select('_id').lean()).map((a) => a._id);
  await Answer.deleteMany({ doubt: doubt._id });
  await doubt.deleteOne();
  await closeReportsFor([doubt._id, ...answerIds]);
  res.json({ message: 'Doubt deleted' });
}

// POST /api/doubts/:id/answers   (logged in)
export async function addAnswer(req, res) {
  const doubt = await findDoubt(req.params.id);
  const body = req.body?.body;
  if (typeof body === 'string' && body.length > MAX_ANSWER_LENGTH) {
    throw new ApiError(400, `Answer can be at most ${MAX_ANSWER_LENGTH} characters`);
  }

  const answer = await Answer.create({ doubt: doubt._id, body, author: req.user._id });
  await Doubt.updateOne({ _id: doubt._id }, { $inc: { answerCount: 1 } });
  await recordActivity(req.user._id);
  await notify(doubt.author, {
    type: 'answer',
    message: `${req.user.name} answered your doubt "${short(doubt.title)}"`,
    link: `/doubts/${doubt._id}`,
    actor: req.user._id,
  });
  await answer.populate(AUTHOR);
  res.status(201).json(answer);
}

// POST /api/doubts/:id/ai-answer   (doubt author or staff, once per doubt)
export async function addAiAnswer(req, res) {
  const doubt = await findDoubt(req.params.id);
  assertCanModify(doubt, req.user);
  if (doubt.aiAnswered) throw new ApiError(409, 'The AI helper has already answered this doubt');

  // Claim the slot first so two clicks cannot create two AI answers
  const claimed = await Doubt.updateOne({ _id: doubt._id, aiAnswered: { $ne: true } }, { aiAnswered: true });
  if (!claimed.modifiedCount) throw new ApiError(409, 'The AI helper has already answered this doubt');

  let body;
  try {
    await doubt.populate(SUBJECT);
    body = await answerDoubt({
      title: doubt.title,
      body: doubt.body,
      subject: doubt.subject?.name,
      tags: doubt.tags,
    });
  } catch (err) {
    await Doubt.updateOne({ _id: doubt._id }, { aiAnswered: false }); // allow a retry
    throw err;
  }

  const answer = await Answer.create({ doubt: doubt._id, body, isAI: true });
  await Doubt.updateOne({ _id: doubt._id }, { $inc: { answerCount: 1 } });
  await notify(doubt.author, {
    type: 'ai-answer',
    message: `The AI helper answered your doubt "${short(doubt.title)}"`,
    link: `/doubts/${doubt._id}`,
    actor: req.user._id,
  });
  res.status(201).json(answer);
}

// DELETE /api/doubts/:id/answers/:answerId   (answer author or staff; AI answers: doubt author or staff)
export async function deleteAnswer(req, res) {
  const answer = await findAnswerOfDoubt(req.params.id, req.params.answerId);
  const doubt = await findDoubt(req.params.id);
  assertCanModify(answer.isAI ? doubt : answer, req.user);

  await answer.deleteOne();
  doubt.answerCount = Math.max(doubt.answerCount - 1, 0);
  if (doubt.acceptedAnswer?.equals(answer._id)) {
    doubt.acceptedAnswer = undefined;
    doubt.acceptedAt = undefined;
    doubt.status = 'open';
  }
  await doubt.save();
  await closeReportsFor([answer._id]);
  res.json({ message: 'Answer deleted' });
}

// PATCH /api/doubts/:id/answers/:answerId/accept   (doubt author or staff)
// Marks the answer as accepted and the doubt as resolved. Calling it again on the same answer un-accepts it.
export async function acceptAnswer(req, res) {
  const doubt = await findDoubt(req.params.id);
  assertCanModify(doubt, req.user);
  const answer = await findAnswerOfDoubt(doubt._id, req.params.answerId);

  if (doubt.acceptedAnswer?.equals(answer._id)) {
    doubt.acceptedAnswer = undefined;
    doubt.acceptedAt = undefined;
    doubt.status = 'open';
  } else {
    doubt.acceptedAnswer = answer._id;
    doubt.acceptedAt = new Date();
    doubt.status = 'resolved';
    if (answer.author) {
      await notify(answer.author, {
        type: 'accepted',
        message: `Your answer on "${short(doubt.title)}" was accepted`,
        link: `/doubts/${doubt._id}`,
        actor: req.user._id,
      });
    }
  }
  await doubt.save();
  res.json({ status: doubt.status, acceptedAnswer: doubt.acceptedAnswer ?? null });
}

// POST /api/doubts/:id/answers/:answerId/upvote   (logged in) -> toggles your upvote
export async function toggleUpvote(req, res) {
  const answer = await findAnswerOfDoubt(req.params.id, req.params.answerId);
  if (answer.author?.equals(req.user._id)) throw new ApiError(400, 'You cannot upvote your own answer');

  const alreadyUpvoted = answer.upvotes.some((id) => id.equals(req.user._id));
  if (alreadyUpvoted) answer.upvotes.pull(req.user._id);
  else answer.upvotes.addToSet(req.user._id);
  await answer.save();

  if (!alreadyUpvoted && answer.author) {
    const doubt = await Doubt.findById(answer.doubt).select('title').lean();
    await notify(answer.author, {
      type: 'upvote',
      message: `${req.user.name} upvoted your answer on "${short(doubt?.title || 'a doubt')}"`,
      link: `/doubts/${answer.doubt}`,
      actor: req.user._id,
    });
  }

  res.json({ upvoted: !alreadyUpvoted, upvoteCount: answer.upvotes.length });
}
