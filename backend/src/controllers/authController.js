import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Institution } from '../models/Institution.js';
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

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return fail(res, 'An account with this email already exists', 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      email,
      passwordHash,
      fullName,
      role: 'student',
    });

    await logAudit({
      userId: user._id,
      action: 'STUDENT_REGISTERED',
      details: { email: user.email },
      ipAddress: req.ip,
    });

    return ok(res, { id: user._id, email: user.email, fullName: user.fullName, role: user.role }, 201);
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

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      await logAudit({
        action: 'LOGIN_FAILED',
        details: { email },
        ipAddress: req.ip,
      });
      return fail(res, 'Invalid email or password', 401);
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      await logAudit({
        userId: user._id,
        action: 'LOGIN_FAILED',
        details: { email },
        ipAddress: req.ip,
      });
      return fail(res, 'Invalid email or password', 401);
    }

    if (user.role === 'issuer') {
      const issuerGate = await issuerLoginAllowed(user);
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
      ipAddress: req.ip,
    });

    return ok(res, {
      token,
      user: {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        institutionId: user.institutionId,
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
    institutionId: u.institutionId,
    phone: u.phone,
    jobTitle: u.jobTitle,
  });
}

async function issuerLoginAllowed(user) {
  if (user.role !== 'issuer') {
    return user.isActive ? { ok: true } : { ok: false, message: 'Account is deactivated' };
  }
  if (!user.institutionId) {
    return { ok: false, message: 'Issuer is not linked to an institution' };
  }
  const institution = await Institution.findById(user.institutionId);
  if (!institution || institution.status !== 'approved') {
    return {
      ok: false,
      message: 'Your institution is awaiting administrator approval. Try again after approval.',
    };
  }
  if (user.issuerApprovalStatus === 'pending') {
    return {
      ok: false,
      message: 'Your issuer account is awaiting administrator approval.',
    };
  }
  if (user.issuerApprovalStatus === 'rejected') {
    return { ok: false, message: 'Your issuer application was rejected. Contact the platform admin.' };
  }
  if (!user.isActive) {
    return { ok: false, message: 'Account is deactivated' };
  }
  return { ok: true };
}

export async function updateProfile(req, res, next) {
  try {
    const { fullName, phone, jobTitle } = req.body;
    if (fullName) req.user.fullName = fullName;
    if (phone !== undefined) req.user.phone = phone;
    if (jobTitle !== undefined) req.user.jobTitle = jobTitle;
    await req.user.save();
    const u = req.user;
    return ok(res, {
      id: u._id,
      email: u.email,
      fullName: u.fullName,
      role: u.role,
      institutionId: u.institutionId,
      phone: u.phone,
      jobTitle: u.jobTitle,
    });
  } catch (err) {
    next(err);
  }
}