import Subject from '../models/Subject.js';
import Resource from '../models/Resource.js';
import Quiz from '../models/Quiz.js';
import Doubt from '../models/Doubt.js';
import ApiError from '../utils/ApiError.js';
import { pick, searchRegex, isObjectId } from '../utils/helpers.js';

const FIELDS = ['name', 'code', 'description', 'course', 'semester', 'category'];

const countMap = (rows) => new Map(rows.map((r) => [String(r._id), r.count]));

// GET /api/subjects?course=&semester=&category=&search=
export async function listSubjects(req, res) {
  const { course, semester, category, search } = req.query;
  const filter = {};
  if (category) filter.category = String(category);
  if (course) filter.course = course;
  if (semester) filter.semester = semester;
  if (search) filter.name = searchRegex(search);

  const [subjects, resourceCounts, quizCounts] = await Promise.all([
    Subject.find(filter).sort({ semester: 1, name: 1 }).lean(),
    Resource.aggregate([{ $group: { _id: '$subject', count: { $sum: 1 } } }]),
    Quiz.aggregate([{ $group: { _id: '$subject', count: { $sum: 1 } } }]),
  ]);

  const resources = countMap(resourceCounts);
  const quizzes = countMap(quizCounts);
  res.json(
    subjects.map((s) => ({
      ...s,
      resourceCount: resources.get(String(s._id)) || 0,
      quizCount: quizzes.get(String(s._id)) || 0,
    }))
  );
}

// GET /api/subjects/:id   (id or slug, e.g. /api/subjects/database-management-systems)
export async function getSubject(req, res) {
  const { id } = req.params;
  const subject = await Subject.findOne(isObjectId(id) ? { _id: id } : { slug: id }).lean();
  if (!subject) throw new ApiError(404, 'Subject not found');

  const [byType, quizCount] = await Promise.all([
    Resource.aggregate([
      { $match: { subject: subject._id } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
    ]),
    Quiz.countDocuments({ subject: subject._id }),
  ]);

  const counts = { notes: 0, paper: 0, tutorial: 0, quizzes: quizCount };
  for (const row of byType) counts[row._id] = row.count;

  res.json({ ...subject, counts });
}

// POST /api/subjects   (admin)
export async function createSubject(req, res) {
  const subject = await Subject.create(pick(req.body, FIELDS));
  res.status(201).json(subject);
}

// PATCH /api/subjects/:id   (admin)
export async function updateSubject(req, res) {
  const subject = await Subject.findById(req.params.id);
  if (!subject) throw new ApiError(404, 'Subject not found');

  Object.assign(subject, pick(req.body, FIELDS));
  await subject.save();
  res.json(subject);
}

// DELETE /api/subjects/:id   (admin)
export async function deleteSubject(req, res) {
  const subject = await Subject.findById(req.params.id);
  if (!subject) throw new ApiError(404, 'Subject not found');

  const [hasResources, hasQuizzes] = await Promise.all([
    Resource.exists({ subject: subject._id }),
    Quiz.exists({ subject: subject._id }),
  ]);
  if (hasResources || hasQuizzes) {
    throw new ApiError(409, 'This subject still has resources or quizzes. Delete or move them first.');
  }

  await Doubt.updateMany({ subject: subject._id }, { $unset: { subject: 1 } });
  await subject.deleteOne();
  res.json({ message: 'Subject deleted' });
}
