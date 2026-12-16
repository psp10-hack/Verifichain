import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { findAccountById } from '../services/accountService.js';
import { issuerAccessAllowed } from '../services/issuerAccessService.js';
import { fail } from '../utils/apiResponse.js';

export function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      institutionId: user.institutionId ? user.institutionId.toString() : null,
    },
    env.jwtSecret,
    { expiresIn: '8h' }
  );
}

export async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;
    const cookieToken = req.cookies?.token;
    const token = cookieToken || (header?.startsWith('Bearer ') ? header.slice(7) : null);

    if (!token) {
      return fail(res, 'Authentication required', 401);
    }

    const payload = jwt.verify(token, env.jwtSecret);
    const user = await findAccountById(payload.sub, payload.role);
    if (!user) {
      return fail(res, 'Invalid or inactive user', 401);
    }

    if (user.role === 'issuer') {
      const gate = await issuerAccessAllowed(user);
      if (!gate.ok) {
        return fail(res, gate.message, 401);
      }
    } else if (!user.isActive) {
      return fail(res, 'Invalid or inactive user', 401);
    }

    req.user = user;
    req.auth = payload;
    next();
  } catch {
    return fail(res, 'Invalid or expired session', 401);
  }
}

export function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return fail(res, 'You do not have permission for this action', 403);
    }
    next();
  };
}