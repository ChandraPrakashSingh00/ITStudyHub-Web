import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import User, { hashToken } from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { pick } from '../utils/helpers.js';
import { sendMail, appUrl, emailEnabled } from '../utils/mailer.js';
import { aiEnabled } from '../services/ai.js';
import { paymentMode } from '../services/payments.js';
import { MAX_FILE_SIZE_MB } from '../middleware/upload.js';

function signToken(user) {
  return jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function sendAuth(res, status, user) {
  res.status(status).json({ token: signToken(user), user });
}

async function sendVerificationEmail(user, token) {
  try {
    await sendMail({
      to: user.email,
      subject: 'Verify your ITStudyHub email',
      intro: `Hi ${user.name}, please confirm that this is your email address.`,
      buttonText: 'Verify email',
      link: appUrl(`/verify-email/${token}`),
      outro: 'This link is valid for 24 hours.',
    });
  } catch (err) {
    console.error('Could not send verification email:', err.message);
  }
}

// GET /api/auth/config  -> which optional features this server has turned on
export function getConfig(req, res) {
  res.json({
    googleClientId: process.env.GOOGLE_CLIENT_ID || null,
    emailEnabled: emailEnabled(),
    aiEnabled: aiEnabled(),
    paymentsEnabled: Boolean(paymentMode()),
    paymentMode: paymentMode(), // 'upi', 'razorpay' or null
    maxFileSizeMb: MAX_FILE_SIZE_MB,
  });
}

// POST /api/auth/register
export async function register(req, res) {
  // role is not picked: every new account is a student
  const user = new User(pick(req.body, ['name', 'email', 'password', 'course', 'semester']));
  const token = user.createEmailToken('verify');
  await user.save();
  await sendVerificationEmail(user, token);
  sendAuth(res, 201, user);
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    throw new ApiError(400, 'Email and password are required');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (user && !user.password) {
    throw new ApiError(401, 'This account uses Google sign-in. Continue with Google, or use "Forgot password" to set a password.');
  }
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  sendAuth(res, 200, user);
}

// POST /api/auth/google   Body: { credential }  (ID token from the Google Sign-In button)
let googleClient;
export async function googleLogin(req, res) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) throw new ApiError(503, 'Google sign-in is not set up on this server');

  const { credential } = req.body ?? {};
  if (typeof credential !== 'string' || !credential) throw new ApiError(400, 'Google credential is required');

  googleClient ??= new OAuth2Client(clientId);
  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: clientId });
    payload = ticket.getPayload();
  } catch {
    throw new ApiError(401, 'Google sign-in failed, please try again');
  }
  if (!payload?.email || !payload.email_verified) {
    throw new ApiError(400, 'Your Google account email is not verified');
  }

  const email = payload.email.toLowerCase();
  let user = await User.findOne({ googleId: payload.sub });
  let status = 200;
  if (!user) {
    user = await User.findOne({ email });
    if (user) {
      // Existing email/password account: link Google to it
      user.googleId = payload.sub;
      user.emailVerified = true;
      await user.save();
    } else {
      user = await User.create({
        name: (payload.name || email.split('@')[0]).slice(0, 60),
        email,
        googleId: payload.sub,
        emailVerified: true,
      });
      status = 201;
    }
  }
  sendAuth(res, status, user);
}

// POST /api/auth/forgot-password   Body: { email }
// Always gives the same answer, so nobody can find out which emails have accounts
export async function forgotPassword(req, res) {
  const { email } = req.body ?? {};
  if (typeof email !== 'string' || !email.trim()) throw new ApiError(400, 'Email is required');

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (user) {
    const token = user.createEmailToken('reset');
    await user.save({ validateBeforeSave: false });
    try {
      await sendMail({
        to: user.email,
        subject: 'Reset your ITStudyHub password',
        intro: `Hi ${user.name}, we received a request to reset your password.`,
        buttonText: 'Reset password',
        link: appUrl(`/reset-password/${token}`),
        outro: 'This link is valid for 1 hour. If you did not ask for this, you can ignore this email.',
      });
    } catch (err) {
      console.error('Could not send password reset email:', err.message);
    }
  }
  res.json({ message: 'If an account exists for this email, a reset link has been sent.' });
}

// POST /api/auth/reset-password/:token   Body: { password }  -> logs the user in
export async function resetPassword(req, res) {
  const { password } = req.body ?? {};
  if (typeof password !== 'string') throw new ApiError(400, 'New password is required');

  const user = await User.findOne({
    resetPasswordToken: hashToken(String(req.params.token)),
    resetPasswordExpires: { $gt: new Date() },
  });
  if (!user) throw new ApiError(400, 'This reset link is invalid or has expired. Please request a new one.');

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  user.emailVerified = true; // they opened a link sent to this email
  await user.save();
  sendAuth(res, 200, user);
}

// POST /api/auth/verify-email/:token
// The token is kept until it expires, so opening the link twice still shows success
export async function verifyEmail(req, res) {
  const user = await User.findOne({
    emailVerifyToken: hashToken(String(req.params.token)),
    emailVerifyExpires: { $gt: new Date() },
  });
  if (!user) throw new ApiError(400, 'This verification link is invalid or has expired.');

  if (!user.emailVerified) {
    user.emailVerified = true;
    await user.save({ validateBeforeSave: false });
  }
  res.json({ message: 'Email verified', email: user.email });
}

// POST /api/auth/resend-verification   (logged in)
export async function resendVerification(req, res) {
  if (req.user.emailVerified) throw new ApiError(400, 'Your email is already verified');
  const token = req.user.createEmailToken('verify');
  await req.user.save({ validateBeforeSave: false });
  await sendVerificationEmail(req.user, token);
  res.json({ message: `Verification link sent to ${req.user.email}` });
}

// GET /api/auth/me
export function getMe(req, res) {
  res.json(req.user);
}

// PATCH /api/auth/me
export async function updateMe(req, res) {
  Object.assign(req.user, pick(req.body, ['name', 'course', 'semester']));
  await req.user.save();
  res.json(req.user);
}

// PATCH /api/auth/me/password   Body: { currentPassword, newPassword }
// Google-only accounts (no password yet) can set one without currentPassword.
// Returns a new token: older sessions are logged out.
export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body ?? {};
  if (typeof newPassword !== 'string') throw new ApiError(400, 'newPassword is required');

  const user = await User.findById(req.user._id).select('+password');
  if (user.password) {
    if (typeof currentPassword !== 'string' || !(await user.comparePassword(currentPassword))) {
      throw new ApiError(400, 'Current password is incorrect');
    }
  }
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated', token: signToken(user), user });
}
