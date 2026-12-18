import mongoose from 'mongoose';
import Progress from '../models/Progress.js';
import Resource from '../models/Resource.js';
import Subject from '../models/Subject.js';
import Quiz from '../models/Quiz.js';
import QuizAttempt from '../models/QuizAttempt.js';
import { hasTier } from '../utils/plans.js';

const DAY_MS = 24 * 60 * 60 * 1000;

// Subjects of the student's own semester (and course, when the subject has one)
async function mySemesterSubjectIds(user) {
  if (!user.semester && !user.course) return [];
  const filter = user.semester
    ? {
        semester: user.semester,
        ...(user.course && { $or: [{ course: user.course }, { course: null }, { course: '' }] }),
      }
    : { course: user.course };
  return (await Subject.find(filter).select('_id').lean()).map((s) => String(s._id));
}

// GET /api/recommendations   (logged in)
// { continue: [subjects in progress], resources: [...], quizzes: [...] } - each item has a `reason`
export async function getRecommendations(req, res) {
  const user = req.user;
  const [done, attempts, semesterIds] = await Promise.all([
    Progress.find({ user: user._id }).select('resource subject completedAt').lean(),
    QuizAttempt.aggregate([
      { $match: { user: user._id } },
      { $group: { _id: '$quiz', best: { $max: '$percentage' } } },
    ]),
    mySemesterSubjectIds(user),
  ]);

  // Subjects the student has been studying, most recent first
  const lastActive = new Map();
  for (const p of done) {
    const key = String(p.subject);
    if (!lastActive.has(key) || lastActive.get(key) < p.completedAt) lastActive.set(key, p.completedAt);
  }
  const activeIds = [...lastActive.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);

  // 1. Continue studying: active subjects that are not finished yet
  const totals = await Resource.aggregate([
    { $match: { subject: { $in: activeIds.map((id) => new mongoose.Types.ObjectId(id)) } } },
    { $group: { _id: '$subject', total: { $sum: 1 } } },
  ]);
  const totalBy = new Map(totals.map((t) => [String(t._id), t.total]));
  const doneBy = new Map();
  for (const p of done) doneBy.set(String(p.subject), (doneBy.get(String(p.subject)) || 0) + 1);
  const unfinished = activeIds.filter((id) => (doneBy.get(id) || 0) < (totalBy.get(id) || 0)).slice(0, 3);
  const subjects = await Subject.find({ _id: { $in: unfinished } }).select('name slug code').lean();
  const continueList = unfinished
    .map((id) => {
      const subject = subjects.find((s) => String(s._id) === id);
      const total = totalBy.get(id) || 0;
      const completed = doneBy.get(id) || 0;
      return subject && { subject, completed, total, percentage: Math.round((completed / total) * 100) };
    })
    .filter(Boolean);

  const semester = new Set(semesterIds);
  const active = new Set(unfinished);
  const twoWeeksAgo = Date.now() - 14 * DAY_MS;

  // 2. Resources not completed yet, scored by how relevant they are
  const candidates = await Resource.find({ _id: { $nin: done.map((p) => p.resource) } })
    .sort({ views: -1, createdAt: -1 })
    .limit(200)
    .populate('subject', 'name slug')
    .select('-aiSummary');
  const resources = candidates
    .filter((r) => hasTier(req.user, r.access)) // only what the student can open
    .map((r) => {
      const subjectId = String(r.subject?._id);
      const isNew = r.createdAt.getTime() > twoWeeksAgo;
      const reasons = [
        active.has(subjectId) && 'Continue this subject',
        semester.has(subjectId) && 'For your semester',
        isNew && 'New',
        r.views >= 5 && 'Popular',
      ].filter(Boolean);
      const score =
        (active.has(subjectId) ? 3 : 0) +
        (semester.has(subjectId) ? 2.5 : 0) +
        (isNew ? 0.5 : 0) +
        Math.min(r.views / 20, 1);
      return { resource: r, score, reason: reasons[0] || 'Explore' };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map(({ resource, reason }) => ({ ...resource.toJSON(), reason }));

  // 3. Quizzes: never attempted, or best score below 60%
  const bestBy = new Map(attempts.map((a) => [String(a._id), a.best]));
  const quizzes = await Quiz.aggregate([
    { $project: { title: 1, subject: 1, difficulty: 1, durationMinutes: 1, access: 1, createdAt: 1, questionCount: { $size: '$questions' } } },
    { $sort: { createdAt: -1 } },
    { $limit: 200 },
  ]);
  await Quiz.populate(quizzes, { path: 'subject', select: 'name slug' });
  const quizList = quizzes
    .filter((q) => hasTier(req.user, q.access) && (!bestBy.has(String(q._id)) || bestBy.get(String(q._id)) < 60))
    .map((q) => {
      const subjectId = String(q.subject?._id);
      const best = bestBy.get(String(q._id));
      const retry = best !== undefined;
      const score = (active.has(subjectId) ? 3 : 0) + (semester.has(subjectId) ? 2.5 : 0) + (retry ? 1 : 0);
      const reason = retry
        ? `Try again (best ${best}%)`
        : active.has(subjectId)
          ? 'Test what you studied'
          : semester.has(subjectId)
            ? 'For your semester'
            : 'Not attempted yet';
      return { ...q, reason, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ score, ...q }) => q); // eslint-disable-line no-unused-vars

  res.json({ continue: continueList, resources, quizzes: quizList });
}
