import Report, { REPORT_STATUSES } from '../models/Report.js';
import Doubt from '../models/Doubt.js';
import Answer from '../models/Answer.js';
import ApiError from '../utils/ApiError.js';
import { pick, isObjectId, getPagination, paginated } from '../utils/helpers.js';
import { notifyStaff } from '../utils/notify.js';

const REASON_LABEL = { spam: 'spam', abusive: 'abusive content', wrong: 'wrong information', other: 'another reason' };

// POST /api/reports   (logged in)  Body: { targetType: "doubt"|"answer", target, reason, details? }
export async function createReport(req, res) {
  const { targetType, target } = req.body ?? {};
  if (!['doubt', 'answer'].includes(targetType)) throw new ApiError(400, 'targetType must be "doubt" or "answer"');
  if (!isObjectId(target)) throw new ApiError(400, 'Invalid target id');

  let doubtId;
  let authorId;
  if (targetType === 'doubt') {
    const doubt = await Doubt.findById(target).select('author').lean();
    if (!doubt) throw new ApiError(404, 'Doubt not found');
    doubtId = doubt._id;
    authorId = doubt.author;
  } else {
    const answer = await Answer.findById(target).select('doubt author').lean();
    if (!answer) throw new ApiError(404, 'Answer not found');
    doubtId = answer.doubt;
    authorId = answer.author;
  }
  if (authorId && String(authorId) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot report your own post');
  }

  if (await Report.exists({ reporter: req.user._id, targetType, target })) {
    throw new ApiError(409, 'You have already reported this');
  }
  const report = await Report.create({
    ...pick(req.body, ['reason', 'details']),
    reporter: req.user._id,
    targetType,
    target,
    doubt: doubtId,
  });

  await notifyStaff({
    type: 'report',
    message: `${req.user.name} reported a${targetType === 'answer' ? 'n answer' : ' doubt'} for ${REASON_LABEL[report.reason]}`,
    link: '/admin/reports',
    actor: req.user._id,
  });
  res.status(201).json({ message: 'Thanks, our team will review it', id: report._id });
}

// GET /api/reports?status=open|resolved|dismissed&page=   (staff)
// Each report comes with the reported content, or content: null if it was deleted
export async function listReports(req, res) {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const pg = getPagination(req.query, 20);
  const [reports, total] = await Promise.all([
    Report.find(filter)
      .sort({ createdAt: -1 })
      .skip(pg.skip)
      .limit(pg.limit)
      .populate('reporter', 'name email')
      .populate('resolvedBy', 'name')
      .populate('doubt', 'title')
      .lean(),
    Report.countDocuments(filter),
  ]);

  const idsOf = (type) => reports.filter((r) => r.targetType === type).map((r) => r.target);
  const [doubts, answers] = await Promise.all([
    Doubt.find({ _id: { $in: idsOf('doubt') } }).select('title body author').populate('author', 'name').lean(),
    Answer.find({ _id: { $in: idsOf('answer') } }).select('body author isAI').populate('author', 'name').lean(),
  ]);
  const content = new Map([...doubts, ...answers].map((d) => [String(d._id), d]));

  const items = reports.map((r) => ({ ...r, content: content.get(String(r.target)) || null }));
  res.json(paginated(items, total, pg));
}

// PATCH /api/reports/:id   (staff)  Body: { status: "open"|"resolved"|"dismissed" }
export async function updateReport(req, res) {
  const { status } = req.body ?? {};
  if (!REPORT_STATUSES.includes(status)) throw new ApiError(400, `Status must be one of: ${REPORT_STATUSES.join(', ')}`);

  const report = await Report.findById(req.params.id);
  if (!report) throw new ApiError(404, 'Report not found');
  report.status = status;
  report.resolvedBy = status === 'open' ? undefined : req.user._id;
  report.resolvedAt = status === 'open' ? undefined : new Date();
  await report.save();
  res.json(report);
}
