import bcrypt from 'bcryptjs';
import { StudentAccount } from '../models/StudentAccount.js';
import { emailExists, findAccountByEmail, withAccountRole } from '../services/accountService.js';
import { issuerAccessAllowed } from '../services/issuerAccessService.js';
import { signToken } from '../middleware/auth.js';
import { logAudit } from '../services/auditService.js';
import { ok, fail } from '../utils/apiResponse.js';

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: false,
  maxAge: 8 * 60 * 60 * 1000,
};

export async function registerStudent(req, res, next) {
  try {
    const { email, password, fullName } = req.body;
    if (!email || !password || !fullName) {
      return fail(res, 'Email, password, and full name are required');
    }
    if (password.length < 8) {
      return fail(res, 'Password must be at least 8 characters');
    }

    if (await emailExists(email)) {
      return fail(res, 'An account with this email already exists', 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await StudentAccount.create({
      email,
      passwordHash,
      fullName,
    });
    withAccountRole(user, 'student');

    await logAudit({
      userId: user._id,
      action: 'STUDENT_REGISTERED',
      details: { email: user.email, accountType: 'student' },
      ipAddress: req.ip,
    });

    return ok(
      res,
      { id: user._id, email: user.email, fullName: user.fullName, role: 'student' },
      201
    );
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return fail(res, 'Email and password are required');
    }

    const found = await findAccountByEmail(email);
    if (!found) {
      await logAudit({
        action: 'LOGIN_FAILED',
        details: { email },
        ipAddress: req.ip,
      });
      return fail(res, 'Invalid email or password', 401);
    }

    const user = found.account;
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      await logAudit({
        userId: user._id,
        action: 'LOGIN_FAILED',
        details: { email, accountType: found.role },
        ipAddress: req.ip,
      });
      return fail(res, 'Invalid email or password', 401);
    }

    if (found.role === 'issuer') {
      const issuerGate = await issuerAccessAllowed(user);
      if (!issuerGate.ok) {
        return fail(res, issuerGate.message, 403);
      }
    } else if (!user.isActive) {
      return fail(res, 'Account is deactivated', 403);
    }

    const token = signToken(user);
    res.cookie('token', token, COOKIE_OPTS);

    await logAudit({
      userId: user._id,
      action: 'LOGIN_SUCCESS',
      details: { accountType: found.role },
      ipAddress: req.ip,
    });

    return ok(res, {
      token,
      user: {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        role: found.role,
        institutionId: user.institutionId ?? null,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res) {
  res.clearCookie('token');
  return ok(res, { loggedOut: true });
}

export async function me(req, res) {
  const u = req.user;
  return ok(res, {
    id: u._id,
    email: u.email,
    fullName: u.fullName,
    role: u.role,
    institutionId: u.institutionId ?? null,
    phone: u.phone,
    jobTitle: u.jobTitle ?? '',
  });
}

export async function updateProfile(req, res, next) {
  try {
    const { fullName, phone, jobTitle } = req.body;
    if (fullName) req.user.fullName = fullName;
    if (phone !== undefined) req.user.phone = phone;
    if (jobTitle !== undefined && req.user.role === 'issuer') req.user.jobTitle = jobTitle;
    await req.user.save();
    const u = req.user;
    return ok(res, {
      id: u._id,
      email: u.email,
      fullName: u.fullName,
      role: u.role,
      institutionId: u.institutionId ?? null,
      phone: u.phone,
      jobTitle: u.jobTitle ?? '',
    });
  } catch (err) {
    next(err);
  }
}