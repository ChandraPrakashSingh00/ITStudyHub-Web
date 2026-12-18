import User from '../models/User.js';
import Subject, { SUBJECT_CATEGORIES } from '../models/Subject.js';
import Resource from '../models/Resource.js';
import Quiz from '../models/Quiz.js';
import Doubt from '../models/Doubt.js';
import Rating from '../models/Rating.js';
import InterviewQuestion from '../models/InterviewQuestion.js';
import BlogPost from '../models/BlogPost.js';
import ApiError from '../utils/ApiError.js';
import { searchRegex } from '../utils/helpers.js';
import { lockResource } from '../utils/plans.js';

// GET /api/stats   (public) -> numbers for the home and about pages
export async function getSiteStats(req, res) {
  const [students, byType, quizzes, subjects, solved, interview, posts, rating, categoryRows] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Resource.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }]),
    Quiz.countDocuments(),
    Subject.countDocuments(),
    Doubt.countDocuments({ status: 'resolved' }),
    InterviewQuestion.countDocuments(),
    BlogPost.countDocuments({ published: true }),
    Rating.aggregate([{ $group: { _id: null, average: { $avg: '$value' }, count: { $sum: 1 } } }]),
    // Subjects and resources per category
    Subject.aggregate([
      { $lookup: { from: 'resources', localField: '_id', foreignField: 'subject', as: 'r', pipeline: [{ $project: { _id: 1 } }] } },
      { $group: { _id: { $ifNull: ['$category', 'other'] }, subjects: { $sum: 1 }, resources: { $sum: { $size: '$r' } } } },
    ]),
  ]);

  const resources = { total: 0, notes: 0, paper: 0, tutorial: 0 };
  for (const row of byType) {
    resources[row._id] = row.count;
    resources.total += row.count;
  }
  const perCategory = new Map(categoryRows.map((r) => [r._id, r]));

  res.json({
    students,
    resources,
    quizzes,
    subjects,
    doubtsSolved: solved,
    interviewQuestions: interview,
    blogPosts: posts,
    rating: { average: rating[0] ? Math.round(rating[0].average * 10) / 10 : null, count: rating[0]?.count || 0 },
    categories: SUBJECT_CATEGORIES.map((category) => ({
      category,
      subjects: perCategory.get(category)?.subjects || 0,
      resources: perCategory.get(category)?.resources || 0,
    })),
  });
}

// GET /api/search?q=   (public) -> a few matches of each kind for the search page
export async function search(req, res) {
  const q = String(req.query.q ?? '').trim();
  if (q.length < 2) throw new ApiError(400, 'Type at least 2 characters to search');
  if (q.length > 100) throw new ApiError(400, 'Search can be at most 100 characters');
  const re = searchRegex(q);

  const [subjects, resources, quizzes, doubts, interview] = await Promise.all([
    Subject.find({ $or: [{ name: re }, { code: re }, { description: re }] })
      .sort({ name: 1 })
      .limit(6)
      .select('name slug code description category'),
    Resource.find({ $or: [{ title: re }, { description: re }] })
      .sort({ views: -1 })
      .limit(8)
      .populate('subject', 'name slug')
      .select('-aiSummary'),
    Quiz.find({ $or: [{ title: re }, { description: re }] })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('subject', 'name slug')
      .select('title description difficulty subject access'),
    Doubt.find({ $or: [{ title: re }, { tags: q.toLowerCase() }] })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title status answerCount createdAt'),
    InterviewQuestion.find({ $or: [{ question: re }, { tags: q.toLowerCase() }] })
      .limit(5)
      .select('question topic difficulty access'),
  ]);

  const total = subjects.length + resources.length + quizzes.length + doubts.length + interview.length;
  res.json({
    q,
    total,
    subjects,
    resources: resources.map((r) => lockResource(r.toJSON(), req.user)),
    quizzes,
    doubts,
    interview,
  });
}
