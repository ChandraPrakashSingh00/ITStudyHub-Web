import User from '../models/User.js';
import Subject from '../models/Subject.js';
import Resource, { RESOURCE_TYPES } from '../models/Resource.js';
import Quiz from '../models/Quiz.js';
import QuizAttempt from '../models/QuizAttempt.js';
import Doubt from '../models/Doubt.js';
import Answer from '../models/Answer.js';
import Progress from '../models/Progress.js';
import Bookmark from '../models/Bookmark.js';
import Notification from '../models/Notification.js';
import Notice from '../models/Notice.js';
import Report from '../models/Report.js';
import Rating from '../models/Rating.js';
import BlogPost from '../models/BlogPost.js';
import InterviewQuestion from '../models/InterviewQuestion.js';
import ContactMessage from '../models/ContactMessage.js';
import ApiError from '../utils/ApiError.js';
import { ROLES } from '../utils/roles.js';
import { dayKey } from '../utils/activity.js';
import { searchRegex, getPagination, paginated } from '../utils/helpers.js';

const DAY_MS = 24 * 60 * 60 * 1000;

// GET /api/admin/stats   (staff)
export async function getStats(req, res) {
  const [usersByRole, subjects, resourcesByType, quizzes, attempts, doubtsByStatus, answers, notices, openReports, recentUsers, posts, interview, newMessages, subscribers] =
    await Promise.all([
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      Subject.countDocuments(),
      Resource.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }]),
      Quiz.countDocuments(),
      QuizAttempt.countDocuments(),
      Doubt.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Answer.countDocuments(),
      Notice.countDocuments(),
      Report.countDocuments({ status: 'open' }),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt'),
      BlogPost.countDocuments(),
      InterviewQuestion.countDocuments(),
      ContactMessage.countDocuments({ status: 'new' }),
      User.countDocuments({ role: 'student', 'plan.tier': { $in: ['pro', 'premium'] }, 'plan.expiresAt': { $gt: new Date() } }),
    ]);

  const users = { total: 0, students: 0, teachers: 0, admins: 0 };
  for (const row of usersByRole) {
    users[`${row._id}s`] = row.count;
    users.total += row.count;
  }

  const resources = { total: 0, ...Object.fromEntries(RESOURCE_TYPES.map((t) => [t, 0])) };
  for (const row of resourcesByType) {
    resources[row._id] = row.count;
    resources.total += row.count;
  }

  const doubts = { total: 0, open: 0, resolved: 0 };
  for (const row of doubtsByStatus) {
    doubts[row._id] = row.count;
    doubts.total += row.count;
  }

  res.json({
    users,
    subjects,
    resources,
    quizzes: { total: quizzes, attempts },
    doubts,
    answers,
    notices,
    reports: { open: openReports },
    posts,
    interviewQuestions: interview,
    messages: { new: newMessages },
    subscribers, // students on an active paid plan
    recentUsers,
  });
}

// GET /api/admin/analytics?days=30   (staff)
// Daily counts for charts, plus the most used subjects, resources and quizzes in that period
export async function getAnalytics(req, res) {
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 30, 7), 90);
  const timezone = process.env.APP_TIMEZONE || 'Asia/Kolkata';
  const since = new Date(Date.now() - days * DAY_MS);
  const day = (field) => ({ $dateToString: { format: '%Y-%m-%d', date: `$${field}`, timezone } });
  const perDay = (Model, field) =>
    Model.aggregate([
      { $match: { [field]: { $gte: since } } },
      { $group: { _id: day(field), count: { $sum: 1 } } },
    ]);

  const [signups, attempts, doubts, answers, completions, active, topSubjects, topResources, topQuizzes] =
    await Promise.all([
      perDay(User, 'createdAt'),
      perDay(QuizAttempt, 'createdAt'),
      perDay(Doubt, 'createdAt'),
      perDay(Answer, 'createdAt'),
      perDay(Progress, 'completedAt'),
      // Distinct users who did anything (completed, attempted, asked or answered) per day
      Progress.aggregate([
        { $match: { completedAt: { $gte: since } } },
        { $project: { user: 1, at: '$completedAt' } },
        {
          $unionWith: {
            coll: 'quizattempts',
            pipeline: [{ $match: { createdAt: { $gte: since } } }, { $project: { user: 1, at: '$createdAt' } }],
          },
        },
        {
          $unionWith: {
            coll: 'doubts',
            pipeline: [{ $match: { createdAt: { $gte: since } } }, { $project: { user: '$author', at: '$createdAt' } }],
          },
        },
        {
          $unionWith: {
            coll: 'answers',
            pipeline: [
              { $match: { createdAt: { $gte: since }, author: { $ne: null } } },
              { $project: { user: '$author', at: '$createdAt' } },
            ],
          },
        },
        { $group: { _id: day('at'), users: { $addToSet: '$user' } } },
        { $project: { count: { $size: '$users' } } },
      ]),
      // Subject activity = resources completed + quiz attempts in the period
      Progress.aggregate([
        { $match: { completedAt: { $gte: since } } },
        { $project: { subject: 1, kind: { $literal: 'completion' } } },
        {
          $unionWith: {
            coll: 'quizattempts',
            pipeline: [
              { $match: { createdAt: { $gte: since } } },
              { $lookup: { from: 'quizzes', localField: 'quiz', foreignField: '_id', as: 'q', pipeline: [{ $project: { subject: 1 } }] } },
              { $unwind: '$q' },
              { $project: { subject: '$q.subject', kind: { $literal: 'attempt' } } },
            ],
          },
        },
        {
          $group: {
            _id: '$subject',
            completions: { $sum: { $cond: [{ $eq: ['$kind', 'completion'] }, 1, 0] } },
            attempts: { $sum: { $cond: [{ $eq: ['$kind', 'attempt'] }, 1, 0] } },
            total: { $sum: 1 },
          },
        },
        { $sort: { total: -1 } },
        { $limit: 6 },
        { $lookup: { from: 'subjects', localField: '_id', foreignField: '_id', as: 'subject', pipeline: [{ $project: { name: 1, slug: 1, code: 1 } }] } },
        { $unwind: '$subject' },
        { $project: { _id: 0, subject: 1, completions: 1, attempts: 1, total: 1 } },
      ]),
      Resource.find({ views: { $gt: 0 } })
        .sort({ views: -1 })
        .limit(5)
        .select('title type views subject')
        .populate('subject', 'name slug'),
      QuizAttempt.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: '$quiz', attempts: { $sum: 1 }, averagePercentage: { $avg: '$percentage' } } },
        { $sort: { attempts: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'quizzes', localField: '_id', foreignField: '_id', as: 'quiz', pipeline: [{ $project: { title: 1 } }] } },
        { $unwind: '$quiz' },
        { $project: { _id: 0, quiz: 1, attempts: 1, averagePercentage: { $round: ['$averagePercentage', 0] } } },
      ]),
    ]);

  // One entry per day, oldest first, with 0 for days without activity
  const dates = Array.from({ length: days }, (_, i) => dayKey(new Date(Date.now() - (days - 1 - i) * DAY_MS)));
  const toMap = (rows) => new Map(rows.map((r) => [r._id, r.count]));
  const maps = {
    activeUsers: toMap(active),
    signups: toMap(signups),
    completions: toMap(completions),
    attempts: toMap(attempts),
    doubts: toMap(doubts),
    answers: toMap(answers),
  };
  const series = dates.map((date) => ({
    date,
    ...Object.fromEntries(Object.entries(maps).map(([key, map]) => [key, map.get(date) || 0])),
  }));
  const totals = Object.fromEntries(Object.keys(maps).map((key) => [key, series.reduce((sum, d) => sum + d[key], 0)]));

  res.json({ days, series, totals, topSubjects, topResources, topQuizzes });
}

// GET /api/admin/users?search=&role=&page=&limit=   (admin)
export async function listUsers(req, res) {
  const { search, role } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) filter.$or = [{ name: searchRegex(search) }, { email: searchRegex(search) }];

  const pg = getPagination(req.query, 20);
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(pg.skip).limit(pg.limit),
    User.countDocuments(filter),
  ]);
  res.json(paginated(items, total, pg));
}

// PATCH /api/admin/users/:id/role   Body: { role: "student" | "teacher" | "admin" }   (admin)
export async function updateUserRole(req, res) {
  const { role } = req.body ?? {};
  if (!ROLES.includes(role)) throw new ApiError(400, `Role must be one of: ${ROLES.join(', ')}`);
  if (req.params.id === String(req.user._id)) throw new ApiError(400, 'You cannot change your own role');

  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  user.role = role;
  await user.save();
  res.json(user);
}

// DELETE /api/admin/users/:id   (admin) -> removes the account and its personal data
// (their doubts and answers stay, shown without an author)
export async function deleteUser(req, res) {
  if (req.params.id === String(req.user._id)) throw new ApiError(400, 'You cannot delete your own account');

  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  // Their ratings go too, so the averages on those resources are worked out again
  const rated = await Rating.find({ user: user._id }).distinct('resource');
  await Promise.all([
    user.deleteOne(),
    Rating.deleteMany({ user: user._id }),
    Progress.deleteMany({ user: user._id }),
    QuizAttempt.deleteMany({ user: user._id }),
    Bookmark.deleteMany({ user: user._id }),
    Notification.deleteMany({ $or: [{ user: user._id }, { actor: user._id }] }),
    Report.deleteMany({ reporter: user._id }),
  ]);
  await Promise.all(rated.map((id) => Rating.refresh(id)));
  res.json({ message: 'User deleted' });
}
