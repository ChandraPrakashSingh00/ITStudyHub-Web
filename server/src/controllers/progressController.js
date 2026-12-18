import Progress from '../models/Progress.js';
import Resource from '../models/Resource.js';
import Subject from '../models/Subject.js';
import QuizAttempt from '../models/QuizAttempt.js';
import Doubt from '../models/Doubt.js';
import ApiError from '../utils/ApiError.js';
import { recordActivity, currentStreak } from '../utils/activity.js';
import { computePoints } from '../utils/points.js';
import { computeBadges } from '../utils/badges.js';

const percent = (done, total) => (total ? Math.round((done / total) * 100) : 0);

// POST /api/progress/resources/:resourceId  -> mark as completed
export async function markComplete(req, res) {
  const resource = await Resource.findById(req.params.resourceId).select('subject');
  if (!resource) throw new ApiError(404, 'Resource not found');

  await Progress.updateOne(
    { user: req.user._id, resource: resource._id },
    { $setOnInsert: { subject: resource.subject, completedAt: new Date() } },
    { upsert: true }
  );
  await recordActivity(req.user._id);
  res.json({ resourceId: resource._id, completed: true });
}

// DELETE /api/progress/resources/:resourceId  -> mark as not completed
export async function unmarkComplete(req, res) {
  await Progress.deleteOne({ user: req.user._id, resource: req.params.resourceId });
  res.json({ resourceId: req.params.resourceId, completed: false });
}

// GET /api/progress/completed?subject=  -> ids of resources I have completed (for checkmarks in the UI)
export async function listCompleted(req, res) {
  const filter = { user: req.user._id };
  if (req.query.subject) filter.subject = req.query.subject;
  const rows = await Progress.find(filter).select('resource -_id').lean();
  res.json(rows.map((r) => r.resource));
}

// GET /api/progress/me  -> dashboard: per-subject completion, quiz stats, streak, points and badges
export async function getMyProgress(req, res) {
  const userId = req.user._id;
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [totals, completed, quizSummary, bestScores, recent, allTime, thisWeek, perfectScores, doubts] = await Promise.all([
    Resource.aggregate([{ $group: { _id: '$subject', total: { $sum: 1 } } }]),
    Progress.aggregate([{ $match: { user: userId } }, { $group: { _id: '$subject', completed: { $sum: 1 } } }]),
    QuizAttempt.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          attempts: { $sum: 1 },
          averagePercentage: { $avg: '$percentage' },
          quizzes: { $addToSet: '$quiz' },
        },
      },
    ]),
    QuizAttempt.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$quiz',
          bestPercentage: { $max: '$percentage' },
          attempts: { $sum: 1 },
          lastAttemptAt: { $max: '$createdAt' },
        },
      },
      { $sort: { lastAttemptAt: -1 } },
      { $project: { _id: 0, quiz: '$_id', bestPercentage: 1, attempts: 1, lastAttemptAt: 1 } },
    ]),
    QuizAttempt.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('quiz', 'title')
      .select('quiz score total percentage createdAt'),
    computePoints({ userIds: [userId] }),
    computePoints({ userIds: [userId], since: weekAgo }),
    QuizAttempt.countDocuments({ user: userId, percentage: 100 }),
    Doubt.countDocuments({ author: userId }),
  ]);

  await QuizAttempt.populate(bestScores, { path: 'quiz', select: 'title' });

  // Per-subject completion
  const subjects = await Subject.find({ _id: { $in: totals.map((t) => t._id) } }).select('name slug').lean();
  const totalBySubject = new Map(totals.map((t) => [String(t._id), t.total]));
  const doneBySubject = new Map(completed.map((c) => [String(c._id), c.completed]));

  const subjectProgress = subjects
    .map((s) => {
      const total = totalBySubject.get(String(s._id)) || 0;
      const done = doneBySubject.get(String(s._id)) || 0;
      return { subject: s, completed: done, total, percentage: percent(done, total) };
    })
    .sort((a, b) => b.percentage - a.percentage || a.subject.name.localeCompare(b.subject.name));

  const totalResources = subjectProgress.reduce((sum, s) => sum + s.total, 0);
  const totalDone = subjectProgress.reduce((sum, s) => sum + s.completed, 0);
  const summary = quizSummary[0];
  const best = bestScores.filter((b) => b.quiz); // skip quizzes that were deleted
  const mine = allTime.get(String(userId)) || { points: 0, completed: 0, answers: 0, accepted: 0 };
  const longest = req.user.streak?.longest || 0;

  const badges = computeBadges({
    completed: mine.completed,
    attempts: summary?.attempts ?? 0,
    perfectScores,
    quizzesAbove80: best.filter((b) => b.bestPercentage >= 80).length,
    doubts,
    answers: mine.answers,
    accepted: mine.accepted,
    longestStreak: longest,
  });

  res.json({
    points: { total: mine.points, thisWeek: thisWeek.get(String(userId))?.points || 0 },
    streak: { current: currentStreak(req.user.streak), longest },
    badges,
    resources: { completed: totalDone, total: totalResources, percentage: percent(totalDone, totalResources) },
    subjects: subjectProgress,
    quizzes: {
      attempts: summary?.attempts ?? 0,
      quizzesTaken: summary?.quizzes.length ?? 0,
      averagePercentage: summary ? Math.round(summary.averagePercentage) : 0,
      best,
      recent,
    },
  });
}
