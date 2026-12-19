import crypto from 'node:crypto';
import Plan from '../models/Plan.js';
import Payment, { PAYMENT_STATUSES } from '../models/Payment.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { isStaff } from '../utils/roles.js';
import { pick, getPagination, paginated, searchRegex, isObjectId } from '../utils/helpers.js';
import { notify, notifyAdmins } from '../utils/notify.js';
import { PLAN_TIERS, PLAN_LABELS, DAY_MS, userTier, isHigherTier } from '../utils/plans.js';
import {
  paymentMode,
  paymentKeyId,
  createOrder as createRazorpayOrder,
  fetchPayment,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from '../services/payments.js';
import { upiId, upiName, upiLink, cleanUtr } from '../services/upi.js';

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
// from: the status the payment must have; set: more fields to save with it
async function completePayment(payment, { paymentId, method, from = { $ne: 'paid' }, set }) {
  const done = await Payment.findOneAndUpdate(
    { _id: payment._id, status: from },
    { ...set, status: 'paid', paymentId, paidAt: new Date(), $unset: { error: 1 } },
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
// -> { mode: "razorpay" | "upi", ... } with what that checkout needs. The amount always comes from the plan on the server.
export async function createOrder(req, res) {
  const mode = paymentMode();
  if (!mode) throw new ApiError(503, 'Online payments are not set up on this site yet');
  if (isStaff(req.user)) throw new ApiError(400, 'Teachers and admins already have every feature');
  await ensurePlans();
  const plan = await Plan.findOne({ key: String(req.body?.plan ?? ''), active: true });
  if (!plan || plan.key === 'free') throw new ApiError(400, 'Choose a paid plan');

  const current = userTier(req.user);
  if (isHigherTier(current, plan.key)) {
    throw new ApiError(409, `You already have ${PLAN_LABELS[current]} until ${dateText(req.user.plan.expiresAt)}`);
  }

  const amount = plan.price * 100;
  if (mode === 'upi') return createUpiOrder(req, res, plan, amount);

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
    mode,
    keyId: paymentKeyId(),
    orderId: order.id,
    amount,
    currency: 'INR',
    plan: { key: plan.key, name: plan.name, durationDays: plan.durationDays },
    prefill: { name: req.user.name, email: req.user.email },
  });
}

const WAITING = 'We are still checking your last UPI payment. You will get a notification when your plan starts.';

// Direct UPI: opening the same plan again gives the same order, so a student who paid and closed the window
// can come back and enter the UTR.
async function createUpiOrder(req, res, plan, amount) {
  if (await Payment.exists({ user: req.user._id, status: 'pending' })) throw new ApiError(409, WAITING);

  const order = { user: req.user._id, plan: plan.key, amount, durationDays: plan.durationDays, method: 'upi', status: 'created' };
  const payment =
    (await Payment.findOne(order)) ??
    (await Payment.create({
      ...order,
      planName: plan.name,
      orderId: `upi_${crypto.randomBytes(8).toString('hex')}`,
      // Letters and digits only: some UPI apps refuse other characters in the note
      receipt: `ITSH${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    }));

  res.status(201).json({
    mode: 'upi',
    orderId: payment.orderId,
    amount,
    currency: 'INR',
    plan: { key: plan.key, name: plan.name, durationDays: plan.durationDays },
    upi: { id: upiId(), name: upiName(), note: payment.receipt, link: upiLink({ amount, note: payment.receipt }) },
  });
}

// POST /api/payments/upi   (logged in)  Body: { orderId, utr }
// The student says they paid. The plan starts only when an admin approves it (reviewPayment).
export async function submitUpiPayment(req, res) {
  const { orderId } = req.body ?? {};
  const utr = cleanUtr(req.body?.utr);
  if (typeof orderId !== 'string') throw new ApiError(400, 'orderId is required');
  if (!utr) throw new ApiError(400, 'Enter the 12-digit UTR number from your UPI app');
  if (await Payment.exists({ user: req.user._id, status: 'pending' })) throw new ApiError(409, WAITING);

  let payment;
  try {
    payment = await Payment.findOneAndUpdate(
      { orderId, user: req.user._id, method: 'upi', status: 'created' },
      { status: 'pending', utr, paymentId: utr, submittedAt: new Date() },
      { returnDocument: 'after' }
    );
  } catch (err) {
    if (err.code === 11000) {
      throw new ApiError(409, 'This UTR number was already used. Check the number, or contact us if it is really yours.');
    }
    throw err;
  }
  if (!payment) throw new ApiError(404, 'Payment not found');

  await notifyAdmins({
    type: 'payment',
    message: `${req.user.name} sent a UPI payment of ₹${payment.amount / 100} for ${payment.planName} (UTR ${utr}). Check it and approve.`,
    link: '/admin/payments?status=pending',
    actor: req.user._id,
  });
  res.json(payment);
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
  const items = await Payment.find({ user: req.user._id, status: { $in: ['pending', 'paid', 'failed'] } })
    .sort({ createdAt: -1 })
    .limit(100)
    .select('-grantedBy -reviewedBy');
  res.json(items);
}

// ---------- admin ----------

// GET /api/admin/payments?status=pending|paid|created|failed&search=&page=   (admin)
export async function listPayments(req, res) {
  const filter = {};
  if (req.query.status) {
    if (!PAYMENT_STATUSES.includes(req.query.status)) throw new ApiError(400, 'Unknown status');
    filter.status = req.query.status;
  }
  if (req.query.search) {
    const re = searchRegex(req.query.search);
    const users = await User.find({ $or: [{ name: re }, { email: re }] }).select('_id').limit(200).lean();
    filter.$or = [{ user: { $in: users.map((u) => u._id) } }, { orderId: re }, { paymentId: re }, { receipt: re }];
  }

  const pg = getPagination(req.query, 20);
  const monthAgo = new Date(Date.now() - 30 * DAY_MS);
  const now = new Date();
  const [items, total, pending, revenue, subscribers] = await Promise.all([
    Payment.find(filter).sort({ createdAt: -1 }).skip(pg.skip).limit(pg.limit).populate('user', 'name email'),
    Payment.countDocuments(filter),
    Payment.countDocuments({ status: 'pending' }),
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
      pendingCount: pending, // direct UPI payments waiting for an admin
      subscribers: { pro: subs.pro ?? 0, premium: subs.premium ?? 0 },
    },
  });
}

// PATCH /api/admin/payments/:id   (admin)  Body: { action: "approve" | "reject", reason? }
// Direct UPI only: approve once the money is in the bank account; the plan starts then.
export async function reviewPayment(req, res) {
  if (!isObjectId(req.params.id)) throw new ApiError(400, 'Invalid id');
  const { action, reason } = req.body ?? {};
  if (!['approve', 'reject'].includes(action)) throw new ApiError(400, 'action must be approve or reject');
  const payment = await Payment.findOne({ _id: req.params.id, method: 'upi' });
  if (!payment) throw new ApiError(404, 'Payment not found');
  const reviewed = new ApiError(409, 'This payment is not waiting for approval any more');
  if (payment.status !== 'pending') throw reviewed;

  if (action === 'reject') {
    const error = (typeof reason === 'string' && reason.trim().slice(0, 200)) || 'We could not find this payment';
    const rejected = await Payment.findOneAndUpdate(
      { _id: payment._id, status: 'pending' },
      { status: 'failed', error, reviewedBy: req.user._id, $unset: { utr: 1 } }, // the UTR can be sent in again
      { returnDocument: 'after' }
    );
    if (!rejected) throw reviewed;
    await notify(rejected.user, {
      type: 'payment',
      message: `Your UPI payment for ${rejected.planName} was not approved: ${error}`,
      link: '/billing',
    });
    return res.json(rejected);
  }

  // Approving a Pro payment must not replace a Premium plan the student got in the meantime
  const user = await User.findById(payment.user);
  const current = userTier(user);
  if (user && isHigherTier(current, payment.plan)) {
    throw new ApiError(409, `${user.name} already has ${PLAN_LABELS[current]}. Return the money and reject this payment.`);
  }
  const done = await completePayment(payment, {
    paymentId: payment.utr,
    method: 'upi',
    from: 'pending',
    set: { reviewedBy: req.user._id },
  });
  if (done.status !== 'paid') throw reviewed;
  res.json(done);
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
