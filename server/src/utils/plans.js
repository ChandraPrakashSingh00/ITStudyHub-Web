// Plans and access levels: free < pro < premium.
// Resources, quizzes and interview questions have an `access` level; a user sees an item when their plan is at
// least that level. Teachers and admins always have everything.
import ApiError from './ApiError.js';
import { isStaff } from './roles.js';

export const PLAN_TIERS = ['free', 'pro', 'premium'];
export const PLAN_LABELS = { free: 'Free', pro: 'Pro', premium: 'Premium' };
export const DAY_MS = 24 * 60 * 60 * 1000;

const rank = (tier) => Math.max(0, PLAN_TIERS.indexOf(tier));

// The plan a user has right now: a paid plan counts until it expires
export function userTier(user) {
  if (!user) return 'free';
  if (isStaff(user)) return 'premium';
  const { tier, expiresAt } = user.plan ?? {};
  return tier && tier !== 'free' && expiresAt && new Date(expiresAt) > new Date() ? tier : 'free';
}

export const hasTier = (user, needed) => rank(userTier(user)) >= rank(needed || 'free');
export const isHigherTier = (a, b) => rank(a) > rank(b);

export function lockedMessage(access, what = 'This') {
  return `${what} is part of the ${PLAN_LABELS[access] ?? 'Pro'} plan. Upgrade to unlock it.`;
}

// A locked resource keeps its title and details but not its file, link or text
export function lockResource(obj, user) {
  if (hasTier(user, obj.access)) return obj;
  const { file, fileUrl, url, content, ...rest } = obj; // eslint-disable-line no-unused-vars
  return { ...rest, locked: true, canSummarize: false };
}

// The first paragraphs of locked notes, shown above the upgrade box (about 80-200 words)
export function previewOf(content = '') {
  const out = [];
  let words = 0;
  for (const para of content.split(/\n\s*\n/)) {
    if (words >= 80) break;
    out.push(para);
    words += para.split(/\s+/).filter(Boolean).length;
    if (words > 200) break;
  }
  let text = out.join('\n\n');
  if ((text.match(/^```/gm) ?? []).length % 2) text += '\n```'; // close a code block cut in half
  return text;
}

// Route guard, after protect: requirePlan('pro', 'The AI helper')
export const requirePlan = (tier, feature) => (req, res, next) => {
  if (!hasTier(req.user, tier)) throw new ApiError(402, `${feature} is part of the ${PLAN_LABELS[tier]} plan`);
  next();
};
