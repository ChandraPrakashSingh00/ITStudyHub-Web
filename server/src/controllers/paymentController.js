import crypto from 'node:crypto';
import Plan from '../models/Plan.js';
import Payment, { PAYMENT_STATUSES } from '../models/Payment.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { isStaff } from '../utils/roles.js';
import { pick, getPagination, paginated, searchRegex, isObjectId } from '../utils/helpers.js';
import { notify } from '../utils/notify.js';
import { PLAN_TIERS, PLAN_LABELS, DAY_MS, userTier, isHigherTier } from '../utils/plans.js';
import {
  paymentsEnabled,
  paymentKeyId,
  createOrder as createRazorpayOrder,
  fetchPayment,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from '../services/payments.js';

const dateText = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: process.env.APP_TIMEZONE || 'Asia/Kolkata',
  });

let defaultsReady = false;
async function ensurePlans() {
  if (defaultsReady) return;
  await Plan.ensureDefaults();
  defaultsReady = true;
}

// ---------- plans ----------

// GET /api/plans  (public; staff with ?all=true also get inactive plans)
export async function listPlans(req, res) {
  await ensurePlans();
  const filter = isStaff(req.user) && req.query.all === 'true' ? {} : { active: true };
  res.json(await Plan.find(filter).sort({ order: 1 }));
}

// PATCH /api/plans/:key   (admin)  Body: { name, tagline, price, durationDays, features, highlight, active }
export async function updatePlan(req, res) {
  await ensurePlans();
  const plan = await Plan.findOne({ key: String(req.params.key) });
  if (!plan) throw new ApiError(404, 'Plan not found');

  const data = pick(req.body, ['name', 'tagline', 'price', 'durationDays', 'features', 'highlight', 'active']);
  if (typeof data.features === 'string') data.features = data.features.split('\n');
  if (data.features !== undefined) {
    if (!Array.isArray(data.features)) throw new ApiError(400, 'features must be a list');
    data.features = data.features.map((f) => String(f).trim()).filter(Boolean);
  }
  for (const key of ['price', 'durationDays']) if (data[key] !== undefined) data[key] = Number(data[key]);
  for (const key of ['highlight', 'active']) if (data[key] !== undefined) data[key] = data[key] === true || data[key] === 'true';
  if (plan.key === 'free') {
    delete data.price;
    delete data.durationDays;
    delete data.active;
  }

  Object.assign(plan, data);
  await plan.save();
  // Only one plan carries the "Most popular" ribbon
  if (plan.highlight) await Plan.updateMany({ _id: { $ne: plan._id } }, { highlight: false });
  res.json(plan);
}

// ---------- buying a plan ----------

// Marks a payment paid (once, even if the checkout and the webhook both report it) and starts the plan.
// Buying the plan you already have adds the days to it; a higher plan starts now.
async function completePayment(payment, { paymentId, method }) {
  const done = await Payment.findOneAndUpdate(
    { _id: payment._id, status: { $ne: 'paid' } },
    { status: 'paid', paymentId, paidAt: new Date(), $unset: { error: 1 } },
    { returnDocument: 'after' }
  );
  if (!done) return Payment.findById(payment._id); // already completed by the other path

  const user = await User.findById(done.user);
  if (!user) return done;
  const now = new Date();
  const start = userTier(user) === done.plan && user.plan?.expiresAt > now ? user.plan.expiresAt : now;
  const expiresAt = new Date(start.getTime() + done.durationDays * DAY_MS);
  await User.updateOne({ _id: user._id }, { plan: { tier: done.plan, expiresAt } });

  done.startsAt = start;
  done.expiresAt = expiresAt;
  done.method = method;
  if (!done.method && paymentId) {
    try {
      done.method = (await fetchPayment(paymentId)).method;
    } catch {
      // the method is only shown on the receipt
    }
  }
  await done.save();
  await notify(user._id, {
    type: 'payment',
    message: `Payment received. Your ${done.planName ?? PLAN_LABELS[done.plan]} plan is active until ${dateText(expiresAt)}.`,
    link: '/billing',
  });
  return done;
}

// POST /api/payments/order   (logged in)  Body: { plan: "pro" | "premium" }
// -> what the Razorpay checkout needs. The amount always comes from the plan on the server.
export async function createOrder(req, res) {
  if (!paymentsEnabled()) throw new ApiError(503, 'Online payments are not set up on this site yet');
  if (isStaff(req.user)) throw new ApiError(400, 'Teachers and admins already have every feature');
  await ensurePlans();
  const plan = await Plan.findOne({ key: String(req.body?.plan ?? ''), active: true });
  if (!plan || plan.key === 'free') throw new ApiError(400, 'Choose a paid plan');

  const current = userTier(req.user);
  if (isHigherTier(current, plan.key)) {
    throw new ApiError(409, `You already have ${PLAN_LABELS[current]} until ${dateText(req.user.plan.expiresAt)}`);
  }

  const amount = plan.price * 100;
  const receipt = `itsh_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
  const order = await createRazorpayOrder({
    amount,
    receipt,
    notes: { user: String(req.user._id), plan: plan.key },
  });
  if (order.amount !== amount || order.currency !== 'INR') throw new ApiError(502, 'The payment gateway returned a different amount');

  await Payment.create({
    user: req.user._id,
    plan: plan.key,
    planName: plan.name,
    amount,
    currency: 'INR',
    durationDays: plan.durationDays,
    orderId: order.id,
    receipt,
  });

  res.status(201).json({
    keyId: paymentKeyId(),
    orderId: order.id,
    amount,
    currency: 'INR',
    plan: { key: plan.key, name: plan.name, durationDays: plan.durationDays },
    prefill: { name: req.user.name, email: req.user.email },
  });
}

// POST /api/payments/verify   (logged in)  Body: { orderId, paymentId, signature } from the checkout
// -> { payment, user } once the signature matches
export async function verifyPayment(req, res) {
  const { orderId, paymentId, signature } = req.body ?? {};
  if (![orderId, paymentId, signature].every((v) => typeof v === 'string' && v.length > 0 && v.length < 200)) {
    throw new ApiError(400, 'orderId, paymentId and signature are required');
  }
  let payment = await Payment.findOne({ orderId, user: req.user._id });
  if (!payment) throw new ApiError(404, 'Payment not found');

  if (payment.status !== 'paid') {
    if (!verifyPaymentSignature(orderId, paymentId, signature)) {
      await Payment.updateOne({ _id: payment._id, status: 'created' }, { error: 'Signature did not match' });
      throw new ApiError(400, 'We could not verify this payment. If money was taken, contact us with the payment ID.');
    }
    payment = await completePayment(payment, { paymentId });
  }
  res.json({ payment, user: await User.findById(req.user._id) });
}

// POST /api/payments/failed   (logged in)  Body: { orderId, reason } -> remembers why the checkout failed
export async function paymentFailed(req, res) {
  const { orderId, reason } = req.body ?? {};
  if (typeof orderId !== 'string') throw new ApiError(400, 'orderId is required');
  await Payment.updateOne(
    { orderId, user: req.user._id, status: 'created' },
    { status: 'failed', error: String(reason ?? 'Payment failed').slice(0, 300) }
  );
  res.json({ message: 'Noted' });
}

// POST /api/payments/webhook   (Razorpay; checked with X-Razorpay-Signature)
// Completes payments even if the student closed the page before the checkout reported back.
export async function webhook(req, res) {
  if (!verifyWebhookSignature(req.rawBody, req.get('x-razorpay-signature'))) throw new ApiError(400, 'Invalid signature');
  const { event, payload } = req.body ?? {};
  const entity = payload?.payment?.entity;
  if (entity?.order_id) {
    const payment = await Payment.findOne({ orderId: entity.order_id });
    if (payment && payment.status !== 'paid') {
      if (['payment.captured', 'order.paid'].includes(event) && entity.amount === payment.amount) {
        await completePayment(payment, { paymentId: entity.id, method: entity.method });
      } else if (event === 'payment.failed') {
        await Payment.updateOne(
          { _id: payment._id, status: 'created' },
          { status: 'failed', error: String(entity.error_description ?? 'Payment failed').slice(0, 300) }
        );
      }
    }
  }
  res.json({ received: true });
}

// GET /api/payments/mine   (logged in) -> my payments, newest first (unfinished checkouts left out)
export async function myPayments(req, res) {
  const items = await Payment.find({ user: req.user._id, status: { $in: ['paid', 'failed'] } })
    .sort({ createdAt: -1 })
    .limit(100)
    .select('-grantedBy');
  res.json(items);
}

// ---------- admin ----------

// GET /api/admin/payments?status=paid|created|failed&search=&page=   (admin)
export async function listPayments(req, res) {
  const filter = {};
  if (req.query.status) {
    if (!PAYMENT_STATUSES.includes(req.query.status)) throw new ApiError(400, 'Unknown status');
    filter.status = req.query.status;
  }
  if (req.query.search) {
    const re = searchRegex(req.query.search);
    const users = await User.find({ $or: [{ name: re }, { email: re }] }).select('_id').limit(200).lean();
    filter.$or = [{ user: { $in: users.map((u) => u._id) } }, { orderId: re }, { paymentId: re }];
  }

  const pg = getPagination(req.query, 20);
  const monthAgo = new Date(Date.now() - 30 * DAY_MS);
  const now = new Date();
  const [items, total, revenue, subscribers] = await Promise.all([
    Payment.find(filter).sort({ createdAt: -1 }).skip(pg.skip).limit(pg.limit).populate('user', 'name email'),
    Payment.countDocuments(filter),
    Payment.aggregate([
      { $match: { status: 'paid', amount: { $gt: 0 } } },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          last30: { $sum: { $cond: [{ $gte: ['$paidAt', monthAgo] }, '$amount', 0] } },
        },
      },
    ]),
    User.aggregate([
      { $match: { 'plan.tier': { $in: ['pro', 'premium'] }, 'plan.expiresAt': { $gt: now }, role: 'student' } },
      { $group: { _id: '$plan.tier', count: { $sum: 1 } } },
    ]),
  ]);
  const subs = Object.fromEntries(subscribers.map((s) => [s._id, s.count]));
  res.json({
    ...paginated(items, total, pg),
    summary: {
      revenue: revenue[0]?.total ?? 0, // paise
      revenueLast30Days: revenue[0]?.last30 ?? 0,
      paidCount: revenue[0]?.count ?? 0,
      subscribers: { pro: subs.pro ?? 0, premium: subs.premium ?? 0 },
    },
  });
}

// PATCH /api/admin/users/:id/plan   (admin)  Body: { plan: "free" | "pro" | "premium", days }
// For payments made outside the site (cash, UPI to the college...). "free" ends the current plan.
export async function grantPlan(req, res) {
  if (!isObjectId(req.params.id)) throw new ApiError(400, 'Invalid id');
  const { plan } = req.body ?? {};
  const days = Number(req.body?.days);
  if (!PLAN_TIERS.includes(plan)) throw new ApiError(400, 'plan must be free, pro or premium');
  if (plan !== 'free' && !(Number.isInteger(days) && days >= 1 && days <= 730)) throw new ApiError(400, 'days must be 1-730');

  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (isStaff(user)) throw new ApiError(400, 'Teachers and admins already have every feature');

  if (plan === 'free') {
    user.plan = { tier: 'free' };
    await user.save();
    return res.json(user);
  }

  await ensurePlans();
  const planDoc = await Plan.findOne({ key: plan });
  const payment = await Payment.create({
    user: user._id,
    plan,
    planName: planDoc?.name ?? PLAN_LABELS[plan],
    amount: 0,
    durationDays: days,
    orderId: `manual_${crypto.randomBytes(8).toString('hex')}`,
    grantedBy: req.user._id,
  });
  await completePayment(payment, { method: 'manual' });
  res.json(await User.findById(user._id));
}
