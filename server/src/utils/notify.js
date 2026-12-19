import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { STAFF_ROLES } from './roles.js';

const BATCH = 1000;

// notify(userIdOrIds, { type, message, link, actor })
// Skips the actor (nobody is notified about their own action). Never throws.
export async function notify(users, { type, message, link, actor }) {
  try {
    const ids = [...new Set((Array.isArray(users) ? users : [users]).filter(Boolean).map(String))].filter(
      (id) => !actor || id !== String(actor)
    );
    const text = message.length > 300 ? `${message.slice(0, 297)}...` : message;
    for (let i = 0; i < ids.length; i += BATCH) {
      await Notification.insertMany(
        ids.slice(i, i + BATCH).map((user) => ({ user, type, message: text, link, actor })),
        { ordered: false }
      );
    }
  } catch (err) {
    console.warn('Could not create notification:', err.message);
  }
}

export async function notifyStaff(data) {
  const staff = await User.find({ role: { $in: STAFF_ROLES } }).select('_id').lean();
  await notify(
    staff.map((u) => u._id),
    data
  );
}

// For things teachers cannot open, like payments
export async function notifyAdmins(data) {
  const admins = await User.find({ role: 'admin' }).select('_id').lean();
  await notify(
    admins.map((u) => u._id),
    data
  );
}

export async function notifyEveryone(data) {
  const users = await User.find().select('_id').lean();
  await notify(
    users.map((u) => u._id),
    data
  );
}

// "Normalization in DBMS kya hai?" -> shortened for notification text
export const short = (text, max = 60) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
