import bcrypt from 'bcryptjs';
import { Certificate } from '../models/Certificate.js';
import { Institution } from '../models/Institution.js';
import { IssuerAccount } from '../models/IssuerAccount.js';
import { emailExists } from '../services/accountService.js';
import { generateCertificateId } from '../utils/certificateId.js';
import { computeIntegrityHash } from '../services/cryptoService.js';
import { generateQrDataUrl, verificationUrl } from '../services/qrService.js';
import { buildCertificatePdf } from '../services/pdfService.js';
import { logAudit } from '../services/auditService.js';
import { revokeCertificateRecord } from '../services/certificateRevokeService.js';
import { applyAutomaticExpiry } from '../services/certificateExpiryService.js';
import { issuerAccessAllowed } from '../services/issuerAccessService.js';
import { ok, fail } from '../utils/apiResponse.js';

async function ensureApprovedIssuer(req, res) {
  const gate = await issuerAccessAllowed(req.user);
  if (!gate.ok) {
    fail(res, gate.message, 403);
    return null;
  }
  const institution = await Institution.findById(req.user.institutionId);
  if (!institution || institution.status !== 'approved') {
    fail(res, 'Your institution is not approved for issuance', 403);
    return null;
  }
  return institution;
}

export async function issuerDashboard(req, res, next) {
  try {
    const institution = await ensureApprovedIssuer(req, res);
    if (!institution) return;

    const institutionId = req.user.institutionId;
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const { AuditLog } = await import('../models/AuditLog.js');
    const [total, active, revoked, thisMonth, recent] = await Promise.all([
      Certificate.countDocuments({ institutionId }),
      Certificate.countDocuments({ institutionId, status: 'active' }),
      Certificate.countDocuments({ institutionId, status: 'revoked' }),
      Certificate.countDocuments({ institutionId, createdAt: { $gte: startOfMonth } }),
      Certificate.find({ institutionId }).sort({ createdAt: -1 }).limit(8),
    ]);
    const verificationToday = await AuditLog.countDocuments({
      action: 'VERIFICATION_REQUEST',
      createdAt: { $gte: startOfDay },
    });

    return ok(res, {
      institution,
      stats: { total, active, revoked, thisMonth, verificationToday },
      recent,
    });
  } catch (err) {
    next(err);
  }
}

export async function certificateFormOptions(req, res) {
  const { EVENT_COURSES, FONT_STYLES } = await import('../config/certificateOptions.js');
  let institutionName = '';
  let logoDataUrl = null;
  if (req.user.institutionId) {
    const inst = await Institution.findById(req.user.institutionId).select('name logoContentType logoData');
    institutionName = inst?.name || '';
    if (inst?.logoData?.length && inst.logoContentType) {
      logoDataUrl = `data:${inst.logoContentType};base64,${inst.logoData.toString('base64')}`;
    }
  }
  return ok(res, {
    events: EVENT_COURSES,
    fontStyles: FONT_STYLES,
    allowCustomEvent: true,
    institutionName,
    logoDataUrl,
  });
}

export async function getInstitutionBranding(req, res, next) {
  try {
    const institution = await Institution.findById(req.user.institutionId).select('name logoContentType logoData');
    if (!institution) return fail(res, 'Institution not found', 404);
    let logoDataUrl = null;
    if (institution.logoData?.length && institution.logoContentType) {
      logoDataUrl = `data:${institution.logoContentType};base64,${institution.logoData.toString('base64')}`;
    }
    return ok(res, {
      name: institution.name,
      logoDataUrl,
    });
  } catch (err) {
    next(err);
  }
}

export async function uploadInstitutionLogo(req, res, next) {
  try {
    const institution = await ensureApprovedIssuer(req, res);
    if (!institution) return undefined;
    if (!req.file) return fail(res, 'Upload a PNG, JPEG, or WebP logo');
    await Institution.findByIdAndUpdate(institution._id, {
      logoContentType: req.file.mimetype,
      logoData: req.file.buffer,
    });
    await logAudit({
      userId: req.user._id,
      action: 'INSTITUTION_LOGO_UPDATED',
      institutionId: institution._id,
      ipAddress: req.ip,
    });
    const logoDataUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    return ok(res, { message: 'Logo saved. It appears on new certificates and PDF downloads.', logoDataUrl });
  } catch (err) {
    next(err);
  }
}

export async function issueCertificate(req, res, next) {
  try {
    const institution = await ensureApprovedIssuer(req, res);
    if (!institution) return;

    const {
      recipientName,
      recipientEmail,
      title,
      description,
      courseInfo,
      eventCourse,
      mobile,
      fontStyle,
      issueDate,
      expiryDate,
    } = req.body;

    const program = eventCourse || courseInfo || '';
    const certTitle = title || program;

    if (!recipientName || !recipientEmail || !certTitle || !issueDate) {
      return fail(res, 'Name, email, event/course, and completion date are required');
    }

    if (mobile && !/^\d{10}$/.test(String(mobile).replace(/\s/g, ''))) {
      return fail(res, 'Mobile number must be 10 digits');
    }

    const certificateId = generateCertificateId();
    const issue = new Date(issueDate);
    const expiry = expiryDate ? new Date(expiryDate) : null;

    if (expiry && Number.isNaN(expiry.getTime())) {
      return fail(res, 'Invalid expiry date');
    }
    if (expiry && expiry < issue) {
      return fail(res, 'Expiry date must be on or after issue date');
    }

    const integrityHash = computeIntegrityHash({
      certificateId,
      recipientName,
      recipientEmail,
      institutionId: institution._id,
      title: certTitle,
      description,
      courseInfo: program,
      eventCourse: program,
      mobile: mobile || '',
      fontStyle: fontStyle || 'Playfair Display',
      issueDate: issue,
      expiryDate: expiry,
    });

    const certificate = await Certificate.create({
      certificateId,
      recipientName,
      recipientEmail,
      title: certTitle,
      description: description || '',
      courseInfo: program,
      eventCourse: program,
      mobile: mobile || '',
      fontStyle: fontStyle || 'Playfair Display',
      institutionId: institution._id,
      issuedByUserId: req.user._id,
      issueDate: issue,
      expiryDate: expiry,
      integrityHash,
      status: 'active',
    });

    const qrCodeDataUrl = await generateQrDataUrl(certificateId);

    await logAudit({
      userId: req.user._id,
      action: 'CERTIFICATE_ISSUED',
      certificateId,
      institutionId: institution._id,
      details: { title, recipientEmail },
      ipAddress: req.ip,
    });

    return ok(
      res,
      {
        certificate,
        verifyUrl: verificationUrl(certificateId),
        qrCodeDataUrl,
      },
      201
    );
  } catch (err) {
    next(err);
  }
}

export async function listInstitutionCertificates(req, res, next) {
  try {
    const institutionId = req.user.institutionId;
    if (!institutionId) return fail(res, 'No institution assigned', 403);

    const q = req.query.q ? String(req.query.q) : '';
    const filter = { institutionId };
    if (q) {
      filter.$or = [
        { certificateId: new RegExp(q, 'i') },
        { recipientName: new RegExp(q, 'i') },
        { title: new RegExp(q, 'i') },
      ];
    }

    const items = await Certificate.find(filter).sort({ createdAt: -1 });
    await Promise.all(items.map((c) => applyAutomaticExpiry(c, { ipAddress: req.ip })));
    return ok(res, items);
  } catch (err) {
    next(err);
  }
}

export async function getCertificate(req, res, next) {
  try {
    const certId = decodeURIComponent(req.params.certificateId).trim().toUpperCase();
    const certificate = await Certificate.findOne({
      certificateId: certId,
      institutionId: req.user.institutionId,
    })
      .populate('institutionId', 'name status registrationNumber')
      .populate('issuedByUserId', 'fullName email');

    if (!certificate) return fail(res, 'Certificate not found', 404);

    await applyAutomaticExpiry(certificate, { ipAddress: req.ip });

    const qrCodeDataUrl = await generateQrDataUrl(certificate.certificateId);
    return ok(res, {
      certificate,
      verifyUrl: verificationUrl(certificate.certificateId),
      qrCodeDataUrl,
    });
  } catch (err) {
    next(err);
  }
}

export async function revokeCertificate(req, res, next) {
  try {
    const certId = decodeURIComponent(req.params.certificateId).trim().toUpperCase();
    const { reason } = req.body;
    const certificate = await Certificate.findOne({
      certificateId: certId,
      institutionId: req.user.institutionId,
    });

    const updated = await revokeCertificateRecord({
      certificate,
      reason: reason || 'Revoked by issuer',
      userId: req.user._id,
      ipAddress: req.ip,
    });
    return ok(res, updated);
  } catch (err) {
    if (err.status) return fail(res, err.message, err.status);
    next(err);
  }
}

export async function downloadPdf(req, res, next) {
  try {
    const certId = decodeURIComponent(req.params.certificateId).trim().toUpperCase();
    const certificate = await Certificate.findOne({
      certificateId: certId,
      institutionId: req.user.institutionId,
    }).populate('institutionId', 'name');

    if (!certificate) return fail(res, 'Certificate not found', 404);

    const institution = await Institution.findById(certificate.institutionId._id).select(
      'name logoContentType logoData'
    );

    const pdf = await buildCertificatePdf({
      certificate,
      institutionName: institution?.name || certificate.institutionId.name,
      institution,
    });

    await logAudit({
      userId: req.user._id,
      action: 'CERTIFICATE_DOWNLOAD',
      certificateId: certificate.certificateId,
      ipAddress: req.ip,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${certificate.certificateId}.pdf"`);
    return res.send(pdf);
  } catch (err) {
    next(err);
  }
}

export async function listTeamIssuers(req, res, next) {
  try {
    const institution = await ensureApprovedIssuer(req, res);
    if (!institution) return undefined;

    const team = await IssuerAccount.find({ institutionId: institution._id })
      .select('-passwordHash')
      .sort({ createdAt: -1 });
    return ok(res, team);
  } catch (err) {
    next(err);
  }
}

export async function requestTeamIssuer(req, res, next) {
  try {
    const institution = await ensureApprovedIssuer(req, res);
    if (!institution) return undefined;

    const { email, password, fullName, jobTitle } = req.body;
    if (!email || !password || !fullName) {
      return fail(res, 'Email, password, and full name are required');
    }
    if (password.length < 8) {
      return fail(res, 'Password must be at least 8 characters');
    }

    const loginEmail = email.toLowerCase().trim();
    if (await emailExists(loginEmail)) return fail(res, 'Email already in use', 409);

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await IssuerAccount.create({
      email: loginEmail,
      passwordHash,
      fullName,
      institutionId: institution._id,
      jobTitle: jobTitle || 'Certificate Issuer',
      isActive: false,
      issuerApprovalStatus: 'pending',
    });

    await logAudit({
      userId: req.user._id,
      action: 'ISSUER_REGISTRATION_REQUEST',
      institutionId: institution._id,
      details: {
        issuerEmail: loginEmail,
        fullName,
        jobTitle: user.jobTitle,
        requestedBy: req.user.email,
      },
      ipAddress: req.ip,
    });

    return ok(
      res,
      {
        message: 'New issuer submitted for administrator approval. They can sign in after approval.',
        id: user._id,
        email: user.email,
        issuerApprovalStatus: user.issuerApprovalStatus,
      },
      201
    );
  } catch (err) {
    next(err);
  }
}