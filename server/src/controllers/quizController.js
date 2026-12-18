import mongoose from 'mongoose';
import Quiz from '../models/Quiz.js';
import QuizAttempt from '../models/QuizAttempt.js';
import Subject from '../models/Subject.js';
import ApiError from '../utils/ApiError.js';
import { pick, isObjectId } from '../utils/helpers.js';
import { isStaff } from '../utils/roles.js';
import { recordActivity } from '../utils/activity.js';
import { generateQuiz as aiGenerateQuiz } from '../services/ai.js';
import { hasTier, lockedMessage } from '../utils/plans.js';

// Quizzes above the user's plan can be listed but not opened, practised or submitted
function ensureAccess(quiz, user) {
  if (!hasTier(user, quiz.access)) throw new ApiError(402, lockedMessage(quiz.access, 'This quiz'));
}

const FIELDS = [
  'title',
  'description',
  'subject',
  'difficulty',
  'durationMinutes',
  'questions',
  'shuffleQuestions',
  'shuffleOptions',
  'allowPractice',
  'negativeMarking',
  'access',
];
const round2 = (n) => Math.round(n * 100) / 100;

// Students must not see the answers before submitting
function hideAnswers(quiz) {
  const obj = quiz.toObject();
  obj.questions = obj.questions.map(({ correctAnswer, explanation, ...rest }) => rest);
  return obj;
}

// GET /api/quizzes?subject=&difficulty=
// Returns quizzes without questions, with questionCount
export async function listQuizzes(req, res) {
  const { subject, difficulty } = req.query;
  const match = {};
  if (subject) {
    if (!isObjectId(subject)) throw new ApiError(400, 'Invalid subject id');
    match.subject = new mongoose.Types.ObjectId(subject);
  }
  if (difficulty) match.difficulty = String(difficulty);

  const quizzes = await Quiz.aggregate([
    { $match: match },
    { $sort: { createdAt: -1 } },
    {
      $project: {
        title: 1,
        description: 1,
        subject: 1,
        difficulty: 1,
        durationMinutes: 1,
        negativeMarking: 1,
        allowPractice: 1,
        access: 1,
        createdAt: 1,
        questionCount: { $size: '$questions' },
      },
    },
  ]);
  await Quiz.populate(quizzes, { path: 'subject', select: 'name slug' });
  for (const q of quizzes) q.locked = !hasTier(req.user, q.access);
  res.json(quizzes);
}

// GET /api/quizzes/:id   (logged in; teachers and admins also get the answers)
export async function getQuiz(req, res) {
  const quiz = await Quiz.findById(req.params.id).populate('subject', 'name slug');
  if (!quiz) throw new ApiError(404, 'Quiz not found');
  ensureAccess(quiz, req.user);
  res.json(isStaff(req.user) ? quiz : hideAnswers(quiz));
}

// POST /api/quizzes/:id/check   (logged in, practice mode)
// Body: { questionId, answer }  -> { correct, correctAnswer, explanation }. Nothing is saved.
export async function checkAnswer(req, res) {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) throw new ApiError(404, 'Quiz not found');
  ensureAccess(quiz, req.user);
  if (!quiz.allowPractice) throw new ApiError(403, 'Practice mode is turned off for this quiz');

  const { questionId, answer } = req.body ?? {};
  const question = isObjectId(questionId) ? quiz.questions.id(questionId) : null;
  if (!question) throw new ApiError(404, 'Question not found in this quiz');
  if (!Number.isInteger(answer) || answer < 0 || answer >= question.options.length) {
    throw new ApiError(400, 'answer must be the index of one of the options');
  }

  res.json({
    correct: answer === question.correctAnswer,
    correctAnswer: question.correctAnswer,
    explanation: question.explanation,
  });
}

// POST /api/quizzes/:id/attempts   (logged in)
// Body: { answers: [2, 0, null, 1], timeTakenSeconds?: 120 }
// -> option index per question, in the quiz's original order (the client undoes any shuffling)
export async function submitAttempt(req, res) {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) throw new ApiError(404, 'Quiz not found');
  ensureAccess(quiz, req.user);

  const { answers, timeTakenSeconds } = req.body ?? {};
  if (!Array.isArray(answers)) {
    throw new ApiError(400, 'answers must be an array of option indexes (one per question)');
  }

  const results = quiz.questions.map((q, i) => {
    const a = answers[i];
    const yourAnswer = Number.isInteger(a) && a >= 0 && a < q.options.length ? a : null;
    return {
      questionId: q._id,
      question: q.question,
      options: q.options,
      yourAnswer,
      correctAnswer: q.correctAnswer,
      isCorrect: yourAnswer === q.correctAnswer,
      explanation: q.explanation,
    };
  });

  const total = results.length;
  const correct = results.filter((r) => r.isCorrect).length;
  const skipped = results.filter((r) => r.yourAnswer === null).length;
  const wrong = total - correct - skipped;
  const negativeMarking = quiz.negativeMarking || 0;
  const score = Math.max(round2(correct - wrong * negativeMarking), 0);
  const percentage = Math.round((score / total) * 100);

  const attempt = await QuizAttempt.create({
    user: req.user._id,
    quiz: quiz._id,
    answers: results.map((r) => r.yourAnswer),
    score,
    total,
    percentage,
    correct,
    wrong,
    skipped,
    timeTakenSeconds:
      Number.isFinite(timeTakenSeconds) && timeTakenSeconds >= 0 ? Math.round(timeTakenSeconds) : undefined,
  });
  await recordActivity(req.user._id);

  res.status(201).json({
    attemptId: attempt._id,
    score,
    total,
    percentage,
    correct,
    wrong,
    skipped,
    negativeMarking,
    results,
  });
}

// GET /api/quizzes/:id/attempts   (logged in) -> my previous attempts of this quiz
export async function myAttempts(req, res) {
  const attempts = await QuizAttempt.find({ user: req.user._id, quiz: req.params.id })
    .sort({ createdAt: -1 })
    .select('score total percentage correct wrong skipped timeTakenSeconds createdAt');
  res.json(attempts);
}

// POST /api/quizzes/generate   (staff)  Body: { topic, subject?, count?, difficulty? }
// Returns a draft quiz written by the AI. It is not saved: the teacher reviews it in the editor first.
export async function generateQuizDraft(req, res) {
  const { topic, subject, difficulty = 'medium' } = req.body ?? {};
  if (typeof topic !== 'string' || topic.trim().length < 3) {
    throw new ApiError(400, 'Please describe the topic (at least 3 characters)');
  }
  if (topic.length > 300) throw new ApiError(400, 'Topic can be at most 300 characters');
  if (!['easy', 'medium', 'hard'].includes(difficulty)) throw new ApiError(400, 'Invalid difficulty');
  const count = Math.min(Math.max(parseInt(req.body.count, 10) || 5, 1), 15);

  let subjectName;
  if (subject) {
    const found = isObjectId(subject) ? await Subject.findById(subject).select('name').lean() : null;
    if (!found) throw new ApiError(400, 'Subject not found');
    subjectName = found.name;
  }

  const draft = await aiGenerateQuiz({ topic: topic.trim(), subject: subjectName, count, difficulty });
  res.json({ ...draft, difficulty, subject: subject || undefined });
}

// POST /api/quizzes   (staff)
export async function createQuiz(req, res) {
  const data = pick(req.body, FIELDS);
  await Subject.ensureExists(data.subject);
  const quiz = await Quiz.create({ ...data, createdBy: req.user._id });
  res.status(201).json(quiz);
}

// PATCH /api/quizzes/:id   (staff)  -- sending "questions" replaces all questions
export async function updateQuiz(req, res) {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) throw new ApiError(404, 'Quiz not found');

  const data = pick(req.body, FIELDS);
  if (data.subject) await Subject.ensureExists(data.subject);
  Object.assign(quiz, data);
  await quiz.save();
  res.json(quiz);
}

// DELETE /api/quizzes/:id   (staff)
export async function deleteQuiz(req, res) {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) throw new ApiError(404, 'Quiz not found');

  await quiz.deleteOne();
  await QuizAttempt.deleteMany({ quiz: quiz._id });
  res.json({ message: 'Quiz deleted' });
}
