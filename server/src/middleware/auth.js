import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { STAFF_ROLES } from '../utils/roles.js';

function readToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

// Returns the user for a token, or throws 401
async function userFromToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, 'Session expired or invalid, please log in again');
  }

  // Role is read from the database, so a role change takes effect immediately
  const user = await User.findById(payload.id);
  if (!user) throw new ApiError(401, 'This account no longer exists');

  // A password change or reset logs out every older session
  if (user.passwordChangedAt && payload.iat * 1000 < user.passwordChangedAt.getTime()) {
    throw new ApiError(401, 'Your password was changed, please log in again');
  }
  return user;
}

// Requires a valid "Authorization: Bearer <token>" header. Sets req.user.
export async function protect(req, res, next) {
  const token = readToken(req);
  if (!token) throw new ApiError(401, 'Please log in to continue');
  req.user = await userFromToken(token);
  next();
}

// Sets req.user when a valid token is sent, but also lets guests through
export async function optionalAuth(req, res, next) {
  const token = readToken(req);
  if (token) {
    try {
      req.user = await userFromToken(token);
    } catch {
      // treat an expired token like a guest
    }
  }
  next();
}

// Use after protect: authorize('admin')
export function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, 'You do not have permission to do this');
    }
    next();
  };
}

export const adminOnly = [protect, authorize('admin')];
// Teachers and admins: content management and moderation
export const staffOnly = [protect, authorize(...STAFF_ROLES)];
