// Razorpay: online payments (UPI, cards, netbanking, wallets) in INR.
// Needs RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET (test keys start with rzp_test_). The webhook is optional
// and needs RAZORPAY_WEBHOOK_SECRET. Docs: https://razorpay.com/docs/payments/server-integration/
import crypto from 'node:crypto';
import ApiError from '../utils/ApiError.js';
import { upiEnabled } from './upi.js';

const API_URL = () => process.env.RAZORPAY_API_URL || 'https://api.razorpay.com/v1';

export const paymentsEnabled = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
export const webhookEnabled = () => Boolean(process.env.RAZORPAY_WEBHOOK_SECRET);
export const paymentKeyId = () => process.env.RAZORPAY_KEY_ID;

// How students pay: 'upi' (our own UPI ID, checked by an admin), 'razorpay', or null when neither is set up.
// UPI_ID wins when both are set.
export const paymentMode = () => (upiEnabled() ? 'upi' : paymentsEnabled() ? 'razorpay' : null);

async function razorpay(method, path, body) {
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');
  let res;
  try {
    res = await fetch(`${API_URL()}${path}`, {
      method,
      headers: { Authorization: `Basic ${auth}`, ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch (err) {
    console.error('Razorpay request failed:', err.message);
    throw new ApiError(502, 'Could not reach the payment gateway, please try again');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    console.error(`Razorpay ${method} ${path} -> ${res.status}:`, data?.error?.description ?? data);
    throw new ApiError(502, res.status === 401 ? 'Payment keys are not valid, please tell the admin' : 'The payment gateway refused the request, please try again');
  }
  return data;
}

// amount in paise
export const createOrder = ({ amount, receipt, notes }) =>
  razorpay('POST', '/orders', { amount, currency: 'INR', receipt, notes });

export const fetchPayment = (paymentId) => razorpay('GET', `/payments/${encodeURIComponent(paymentId)}`);

function safeEqual(expected, received) {
  const a = Buffer.from(expected);
  const b = Buffer.from(String(received ?? ''));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const hmac = (secret, data) => crypto.createHmac('sha256', secret).update(data).digest('hex');

// The checkout returns razorpay_signature = HMAC-SHA256(order_id + "|" + payment_id, key secret)
export function verifyPaymentSignature(orderId, paymentId, signature) {
  if (!paymentsEnabled()) return false;
  return safeEqual(hmac(process.env.RAZORPAY_KEY_SECRET, `${orderId}|${paymentId}`), signature);
}

// Webhooks send X-Razorpay-Signature = HMAC-SHA256(raw body, webhook secret)
export function verifyWebhookSignature(rawBody, signature) {
  if (!webhookEnabled() || !rawBody) return false;
  return safeEqual(hmac(process.env.RAZORPAY_WEBHOOK_SECRET, rawBody), signature);
}
