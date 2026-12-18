import Progress from '../models/Progress.js';
import QuizAttempt from '../models/QuizAttempt.js';
import Answer from '../models/Answer.js';
import Doubt from '../models/Doubt.js';

// How points are earned (shown on the leaderboard page too)
export const POINT_RULES = {
  completed: 5, // per resource marked complete
  quiz: 0.1, // per quiz: best percentage / 10  (100% = 10 points)
  answer: 3, // per answer written
  accepted: 10, // per answer accepted by someone else
};

// Points per user, optionally only for activity after `since` and only for `userIds` (ObjectIds).
// Returns Map(userId string -> { points, completed, quizzes, answers, accepted })
export async function computePoints({ since, userIds } = {}) {
  const after = (field) => (since ? { [field]: { $gte: since } } : {});
  const only = (field) => (userIds ? { [field]: { $in: userIds } } : {});

  const [completed, quizzes, answers, accepted] = await Promise.all([
    Progress.aggregate([
      { $match: { ...after('completedAt'), ...only('user') } },
      { $group: { _id: '$user', count: { $sum: 1 } } },
    ]),
    QuizAttempt.aggregate([
      { $match: { ...after('createdAt'), ...only('user') } },
      { $group: { _id: { user: '$user', quiz: '$quiz' }, best: { $max: '$percentage' } } },
      { $group: { _id: '$_id.user', quizzes: { $sum: 1 }, bestTotal: { $sum: '$best' } } },
    ]),
    Answer.aggregate([
      { $match: { ...after('createdAt'), ...only('author'), isAI: { $ne: true } } },
      { $group: { _id: '$author', count: { $sum: 1 } } },
    ]),
    Doubt.aggregate([
      { $match: { acceptedAnswer: { $ne: null }, ...after('acceptedAt') } },
      {
        $lookup: {
          from: 'answers',
          localField: 'acceptedAnswer',
          foreignField: '_id',
          as: 'answer',
          pipeline: [{ $project: { author: 1, isAI: 1 } }],
        },
      },
      { $unwind: '$answer' },
      // Accepting your own answer on your own doubt earns nothing
      {
        $match: {
          'answer.isAI': { $ne: true },
          $expr: { $ne: ['$answer.author', '$author'] },
          ...only('answer.author'),
        },
      },
      { $group: { _id: '$answer.author', count: { $sum: 1 } } },
    ]),
  ]);

  const stats = new Map();
  const row = (id) => {
    const key = String(id);
    if (!stats.has(key)) stats.set(key, { points: 0, completed: 0, quizzes: 0, quizPoints: 0, answers: 0, accepted: 0 });
    return stats.get(key);
  };
  for (const r of completed) row(r._id).completed = r.count;
  for (const r of quizzes) Object.assign(row(r._id), { quizzes: r.quizzes, quizPoints: r.bestTotal * POINT_RULES.quiz });
  for (const r of answers) row(r._id).answers = r.count;
  for (const r of accepted) row(r._id).accepted = r.count;

  for (const s of stats.values()) {
    s.points = Math.round(
      s.completed * POINT_RULES.completed + s.quizPoints + s.answers * POINT_RULES.answer + s.accepted * POINT_RULES.accepted
    );
    delete s.quizPoints;
  }
  return stats;
}
