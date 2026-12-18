import User from '../models/User.js';
import { computePoints, POINT_RULES } from '../utils/points.js';
import { currentStreak } from '../utils/activity.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const PERIOD_DAYS = { week: 7, month: 30 };

// GET /api/leaderboard?period=all|week|month&limit=20   (logged in)
// Students ranked by points; equal points share a rank. Also returns my own row.
export async function getLeaderboard(req, res) {
  const period = PERIOD_DAYS[req.query.period] ? req.query.period : 'all';
  const since = period === 'all' ? undefined : new Date(Date.now() - PERIOD_DAYS[period] * DAY_MS);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 50);

  const stats = await computePoints({ since });
  const students = await User.find({ _id: { $in: [...stats.keys()] }, role: 'student' })
    .select('name course semester streak')
    .lean();

  const rows = students
    .map((u) => ({
      user: { _id: u._id, name: u.name, course: u.course, semester: u.semester },
      streak: currentStreak(u.streak),
      ...stats.get(String(u._id)),
    }))
    .filter((r) => r.points > 0)
    .sort((a, b) => b.points - a.points || a.user.name.localeCompare(b.user.name));

  let rank = 0;
  let previous = null;
  rows.forEach((row, i) => {
    if (row.points !== previous) {
      rank = i + 1;
      previous = row.points;
    }
    row.rank = rank;
  });

  const me = rows.find((r) => String(r.user._id) === String(req.user._id)) || null;
  res.json({ period, rules: POINT_RULES, total: rows.length, items: rows.slice(0, limit), me });
}
