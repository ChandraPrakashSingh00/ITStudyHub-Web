import User from '../models/User.js';

const DAY_MS = 24 * 60 * 60 * 1000;

// "2026-12-15" for the given moment, in APP_TIMEZONE (default India)
export function dayKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: process.env.APP_TIMEZONE || 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

// Streak to show: it is broken once a whole day passes without activity
export function currentStreak(streak) {
  if (!streak?.lastActiveDate) return 0;
  const active = [dayKey(), dayKey(new Date(Date.now() - DAY_MS))];
  return active.includes(streak.lastActiveDate) ? streak.current || 0 : 0;
}

// Call after any study action (completing a resource, quiz attempt, asking or answering a doubt).
// Updates the user's daily streak. Never throws: a streak problem must not break the request.
export async function recordActivity(userId) {
  try {
    const today = dayKey();
    const user = await User.findById(userId).select('streak').lean();
    if (!user || user.streak?.lastActiveDate === today) return;

    const yesterday = dayKey(new Date(Date.now() - DAY_MS));
    const current = user.streak?.lastActiveDate === yesterday ? (user.streak.current || 0) + 1 : 1;
    // The lastActiveDate condition makes two parallel requests count the day only once
    await User.updateOne(
      { _id: userId, 'streak.lastActiveDate': { $ne: today } },
      {
        $set: {
          'streak.current': current,
          'streak.longest': Math.max(user.streak?.longest || 0, current),
          'streak.lastActiveDate': today,
        },
      }
    );
  } catch (err) {
    console.warn('Could not update streak:', err.message);
  }
}
