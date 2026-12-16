import bcrypt from 'bcryptjs';
import { Institution } from '../models/Institution.js';
import { IssuerAccount } from '../models/IssuerAccount.js';
import { emailExists } from '../services/accountService.js';
import { logAudit } from '../services/auditService.js';
import { ok, fail } from '../utils/apiResponse.js';

/**
 * Public: institution + primary issuer account (home page).
 * Institution stays pending until admin approves; issuer cannot log in until then.
 */
export async function publicRegisterInstitution(req, res, next) {
  try {
    const {
      name,
      contactEmail,
      registrationNumber,
      address,
      website,
      fullName,
      email,
      password,
      jobTitle,
    } = req.body;

    const loginEmail = (email || contactEmail || '').toLowerCase().trim();
    if (!name || !contactEmail || !fullName || !loginEmail || !password) {
      return fail(
        res,
        'Institution name, contact email, your full name, login email, and password are required'
      );
    }
    if (password.length < 8) {
      return fail(res, 'Password must be at least 8 characters');
    }

    if (await emailExists(loginEmail)) {
      return fail(res, 'An account with this email already exists', 409);
    }

    const institution = await Institution.create({
      name,
      contactEmail: contactEmail.toLowerCase().trim(),
      registrationNumber: registrationNumber || '',
      address: address || '',
      website: website || '',
      status: 'pending',
    });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await IssuerAccount.create({
      email: loginEmail,
      passwordHash,
      fullName,
      institutionId: institution._id,
      isActive: false,
      issuerApprovalStatus: 'pending',
      jobTitle: jobTitle || 'Institution primary contact',
    });

    institution.registeredByUserId = user._id;
    await institution.save();

    await logAudit({
      userId: user._id,
      accountType: 'issuer',
      action: 'INSTITUTION_REGISTRATION_REQUEST',
      institutionId: institution._id,
      details: { name, contactEmail: institution.contactEmail, issuerEmail: loginEmail },
      ipAddress: req.ip,
    });

    return ok(
      res,
      {
        message:
          'Registration submitted. After admin approves your institution, sign in as an issuer with your email and password.',
        institutionId: institution._id,
        status: institution.status,
      },
      201
    );
  } catch (err) {
    next(err);
  }
}

/** Public: check institution + issuer approval after home-page registration. */
export async function registrationStatus(req, res) {
  const email = String(req.query.email || '')
    .toLowerCase()
    .trim();
  if (!email) {
    return fail(res, 'Email is required');
  }

  const user = await IssuerAccount.findOne({ email }).populate(
    'institutionId',
    'name status contactEmail registrationNumber address website createdAt'
  );

  if (!user?.institutionId) {
    return ok(res, { found: false });
  }

  const inst = user.institutionId;
  const canLogin =
    inst.status === 'approved' && user.issuerApprovalStatus === 'approved' && user.isActive;

  return ok(res, {
    found: true,
    institution: {
      name: inst.name,
      status: inst.status,
      contactEmail: inst.contactEmail,
      registrationNumber: inst.registrationNumber,
      address: inst.address,
      website: inst.website,
      submittedAt: inst.createdAt,
    },
    issuer: {
      fullName: user.fullName,
      email: user.email,
      jobTitle: user.jobTitle,
      issuerApprovalStatus: user.issuerApprovalStatus,
    },
    canLogin,
    message: canLogin
      ? 'Approved — you can sign in as an issuer now.'
      : inst.status === 'pending'
        ? 'Your institution registration is pending administrator approval.'
        : inst.status === 'rejected'
          ? 'Your institution registration was rejected.'
          : user.issuerApprovalStatus === 'pending'
            ? 'Your institution is approved, but your issuer account is still pending approval.'
            : 'You cannot sign in yet. Contact the platform administrator.',
  });
}