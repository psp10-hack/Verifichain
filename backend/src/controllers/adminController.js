import bcrypt from 'bcryptjs';
import { Institution } from '../models/Institution.js';
import { AdminAccount } from '../models/AdminAccount.js';
import { IssuerAccount } from '../models/IssuerAccount.js';
import { StudentAccount } from '../models/StudentAccount.js';
import { emailExists, findAccountById } from '../services/accountService.js';
import { Certificate } from '../models/Certificate.js';
import { AuditLog } from '../models/AuditLog.js';
import { logAudit } from '../services/auditService.js';
import { buildCertificatePdf } from '../services/pdfService.js';
import { ok, fail } from '../utils/apiResponse.js';

function countsToMap(rows, keyField = '_id') {
  return Object.fromEntries(rows.map((r) => [r[keyField] || 'unknown', r.count]));
}

export async function dashboardStats(_req, res) {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [
    institutions,
    users,
    certificates,
    audits,
    pending,
    pendingIssuers,
    rejectedInst,
    approvedInst,
    activeCerts,
    revokedCerts,
    expiredCerts,
    certByStatus,
    instByStatus,
    usersByRole,
    recentCerts,
    topActions,
    issuers,
    students,
    pendingInstRows,
    pendingIssuerRows,
    recentVerifications,
    verificationsToday,
    recentIssuance,
    recentAuditRows,
  ] = await Promise.all([
    Institution.countDocuments(),
    Promise.all([
      AdminAccount.countDocuments(),
      IssuerAccount.countDocuments(),
      StudentAccount.countDocuments(),
    ]).then((n) => n.reduce((a, b) => a + b, 0)),
    Certificate.countDocuments(),
    AuditLog.countDocuments(),
    Institution.countDocuments({ status: 'pending' }),
    IssuerAccount.countDocuments({ issuerApprovalStatus: 'pending' }),
    Institution.countDocuments({ status: 'rejected' }),
    Institution.countDocuments({ status: 'approved' }),
    Certificate.countDocuments({ status: 'active' }),
    Certificate.countDocuments({ status: 'revoked' }),
    Certificate.countDocuments({ status: 'expired' }),
    Certificate.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Institution.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Promise.all([
      AdminAccount.countDocuments(),
      IssuerAccount.countDocuments(),
      StudentAccount.countDocuments(),
    ]).then(([admin, issuer, student]) => [
      { _id: 'admin', count: admin },
      { _id: 'issuer', count: issuer },
      { _id: 'student', count: student },
    ]),
    Certificate.find({ createdAt: { $gte: sixMonthsAgo } }).select('createdAt').lean(),
    AuditLog.aggregate([
      { $group: { _id: '$action', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    IssuerAccount.countDocuments(),
    StudentAccount.countDocuments(),
    Institution.find({ status: 'pending' })
      .sort({ createdAt: -1 })
      .limit(8)
      .populate('registeredByUserId', 'email fullName jobTitle')
      .lean(),
    IssuerAccount.find({ issuerApprovalStatus: 'pending' })
      .sort({ createdAt: -1 })
      .limit(8)
      .select('email fullName jobTitle createdAt institutionId')
      .populate('institutionId', 'name status')
      .lean(),
    AuditLog.find({ action: 'VERIFICATION_REQUEST' })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('createdAt certificateId details ipAddress')
      .lean(),
    AuditLog.countDocuments({ action: 'VERIFICATION_REQUEST', createdAt: { $gte: startOfDay } }),
    Certificate.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .select('certificateId title recipientName status createdAt institutionId')
      .populate('institutionId', 'name')
      .lean(),
    AuditLog.find({
      action: {
        $in: [
          'INSTITUTION_REGISTRATION_REQUEST',
          'ISSUER_REGISTRATION_REQUEST',
          'INSTITUTION_APPROVED',
          'ISSUER_APPROVED',
          'CERTIFICATE_ISSUED',
          'CERTIFICATE_REVOKED',
        ],
      },
    })
      .sort({ createdAt: -1 })
      .limit(12)
      .populate('userId', 'email fullName role')
      .populate('institutionId', 'name')
      .lean(),
  ]);

  const monthBuckets = {};
  for (let i = 0; i < 6; i += 1) {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthBuckets[key] = 0;
  }
  for (const cert of recentCerts) {
    const d = new Date(cert.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (key in monthBuckets) monthBuckets[key] += 1;
  }

  return ok(res, {
    institutions,
    users,
    certificates,
    auditEvents: audits,
    pendingInstitutions: pending,
    pendingIssuerAccounts: pendingIssuers,
    verificationsToday,
    pendingInstitutionQueue: pendingInstRows,
    pendingIssuerQueue: pendingIssuerRows,
    recentVerifications,
    recentCertificates: recentIssuance,
    recentActivity: recentAuditRows,
    approvedInstitutions: approvedInst,
    rejectedInstitutions: rejectedInst,
    activeCertificates: activeCerts,
    revokedCertificates: revokedCerts,
    expiredCertificates: expiredCerts,
    issuerAccounts: issuers,
    studentAccounts: students,
    charts: {
      certificatesByStatus: countsToMap(certByStatus),
      institutionsByStatus: countsToMap(instByStatus),
      usersByRole: countsToMap(usersByRole),
      certificatesByMonth: monthBuckets,
      topAuditActions: countsToMap(topActions),
    },
  });
}

export async function listInstitutions(_req, res) {
  const items = await Institution.find()
    .sort({ createdAt: -1 })
    .populate('registeredByUserId', 'email fullName jobTitle issuerApprovalStatus isActive');
  return ok(res, items);
}

export async function registerInstitution(req, res, next) {
  try {
    const { name, contactEmail, registrationNumber, address, website } = req.body;
    if (!name || !contactEmail) {
      return fail(res, 'Institution name and contact email are required');
    }
    const institution = await Institution.create({
      name,
      contactEmail,
      registrationNumber: registrationNumber || '',
      address: address || '',
      website: website || '',
      status: 'pending',
    });
    await logAudit({
      userId: req.user._id,
      action: 'INSTITUTION_REGISTERED',
      institutionId: institution._id,
      details: { name },
      ipAddress: req.ip,
    });
    return ok(res, institution, 201);
  } catch (err) {
    next(err);
  }
}

export async function updateInstitutionStatus(req, res, next) {
  try {
    const { status, statusReason } = req.body;
    const allowed = ['approved', 'rejected', 'suspended', 'pending'];
    if (!allowed.includes(status)) {
      return fail(res, 'Invalid status');
    }
    const institution = await Institution.findById(req.params.id);
    if (!institution) return fail(res, 'Institution not found', 404);

    institution.status = status;
    institution.statusReason = statusReason || '';
    await institution.save();

    if (status === 'approved') {
      await IssuerAccount.updateMany(
        { institutionId: institution._id },
        { issuerApprovalStatus: 'approved', isActive: true }
      );
    }
    if (status === 'rejected' || status === 'suspended') {
      await IssuerAccount.updateMany(
        { institutionId: institution._id },
        { isActive: false, ...(status === 'rejected' ? { issuerApprovalStatus: 'rejected' } : {}) }
      );
    }

    await logAudit({
      userId: req.user._id,
      accountType: 'admin',
      action: `INSTITUTION_${status.toUpperCase()}`,
      institutionId: institution._id,
      details: { status, statusReason },
      ipAddress: req.ip,
    });

    return ok(res, institution);
  } catch (err) {
    next(err);
  }
}

export async function createIssuer(req, res, next) {
  try {
    const { email, password, fullName, institutionId, jobTitle } = req.body;
    if (!email || !password || !fullName || !institutionId) {
      return fail(res, 'Email, password, full name, and institution are required');
    }
    const institution = await Institution.findById(institutionId);
    if (!institution) return fail(res, 'Institution not found', 404);
    if (institution.status !== 'approved') {
      return fail(res, 'Institution must be approved before creating issuers', 400);
    }

    if (await emailExists(email)) return fail(res, 'Email already in use', 409);

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await IssuerAccount.create({
      email,
      passwordHash,
      fullName,
      institutionId,
      jobTitle: jobTitle || 'Certificate Issuer',
      issuerApprovalStatus: 'approved',
      isActive: true,
    });

    await logAudit({
      userId: req.user._id,
      accountType: 'admin',
      action: 'ISSUER_CREATED',
      institutionId,
      details: { issuerEmail: email },
      ipAddress: req.ip,
    });

    return ok(res, { id: user._id, email: user.email, fullName: user.fullName, institutionId }, 201);
  } catch (err) {
    next(err);
  }
}

export async function listUsers(_req, res) {
  const [admins, issuers, students] = await Promise.all([
    AdminAccount.find().select('-passwordHash').sort({ createdAt: -1 }).lean(),
    IssuerAccount.find().select('-passwordHash').populate('institutionId', 'name').sort({ createdAt: -1 }).lean(),
    StudentAccount.find().select('-passwordHash').sort({ createdAt: -1 }).lean(),
  ]);
  return ok(res, {
    admins: admins.map((a) => ({ ...a, accountType: 'admin', role: 'admin' })),
    issuers: issuers.map((a) => ({ ...a, accountType: 'issuer', role: 'issuer' })),
    students: students.map((a) => ({ ...a, accountType: 'student', role: 'student' })),
  });
}

export async function setUserActive(req, res, next) {
  try {
    const user = await findAccountById(req.params.id);
    if (!user) return fail(res, 'Account not found', 404);
    user.isActive = Boolean(req.body.isActive);
    await user.save();
    await logAudit({
      userId: req.user._id,
      accountType: 'admin',
      action: 'USER_STATUS_CHANGED',
      details: { targetUserId: user._id, accountType: user.role, isActive: user.isActive },
      ipAddress: req.ip,
    });
    return ok(res, { id: user._id, accountType: user.role, isActive: user.isActive });
  } catch (err) {
    next(err);
  }
}

export async function listIssuers(_req, res) {
  const items = await IssuerAccount.find()
    .select('-passwordHash')
    .populate('institutionId', 'name status contactEmail')
    .sort({ createdAt: -1 });
  return ok(res, items);
}

export async function listPendingIssuers(_req, res) {
  const items = await IssuerAccount.find({ issuerApprovalStatus: 'pending' })
    .select('-passwordHash')
    .populate('institutionId', 'name status contactEmail registrationNumber')
    .sort({ createdAt: -1 });
  return ok(res, items);
}

export async function updateIssuerApproval(req, res, next) {
  try {
    const { status, statusReason } = req.body;
    const allowed = ['approved', 'rejected'];
    if (!allowed.includes(status)) {
      return fail(res, 'Status must be approved or rejected');
    }
    const user = await IssuerAccount.findById(req.params.id);
    if (!user) {
      return fail(res, 'Issuer account not found', 404);
    }
    const institution = await Institution.findById(user.institutionId);
    if (!institution || institution.status !== 'approved') {
      return fail(res, 'Institution must be approved before approving issuers', 400);
    }

    user.issuerApprovalStatus = status;
    user.isActive = status === 'approved';
    await user.save();

    await logAudit({
      userId: req.user._id,
      accountType: 'admin',
      action: status === 'approved' ? 'ISSUER_APPROVED' : 'ISSUER_REJECTED',
      institutionId: user.institutionId,
      details: { issuerEmail: user.email, statusReason: statusReason || '' },
      ipAddress: req.ip,
    });

    return ok(res, { ...user.toObject(), role: 'issuer', accountType: 'issuer' });
  } catch (err) {
    next(err);
  }
}

export async function listAllCertificates(req, res) {
  const q = req.query.q ? String(req.query.q).trim() : '';
  const institutionId = req.query.institutionId ? String(req.query.institutionId) : '';

  const filter = {};
  if (institutionId) {
    filter.institutionId = institutionId;
  }

  if (q) {
    const instMatches = await Institution.find({ name: new RegExp(escapeRegex(q), 'i') }).select('_id');
    const instIds = instMatches.map((i) => i._id);
    const or = [
      { certificateId: new RegExp(escapeRegex(q), 'i') },
      { recipientName: new RegExp(escapeRegex(q), 'i') },
      { title: new RegExp(escapeRegex(q), 'i') },
      { recipientEmail: new RegExp(escapeRegex(q), 'i') },
    ];
    if (instIds.length) or.push({ institutionId: { $in: instIds } });
    filter.$or = or;
  }

  const items = await Certificate.find(filter)
    .populate('institutionId', 'name status')
    .sort({ createdAt: -1 })
    .limit(300);
  return ok(res, items);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function downloadCertificatePdf(req, res, next) {
  try {
    const certId = decodeURIComponent(req.params.certificateId).trim().toUpperCase();
    const certificate = await Certificate.findOne({ certificateId: certId }).populate('institutionId', 'name');
    if (!certificate) return fail(res, 'Certificate not found', 404);

    const institution = certificate.institutionId?._id
      ? await Institution.findOne({ _id: certificate.institutionId._id }).select('name logoContentType logoData')
      : null;

    const pdf = await buildCertificatePdf({
      certificate,
      institutionName: institution?.name || certificate.institutionId?.name || 'Institution',
      institution,
    });

    await logAudit({
      userId: req.user._id,
      action: 'CERTIFICATE_DOWNLOAD',
      certificateId: certId,
      ipAddress: req.ip,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${certId}.pdf"`);
    return res.send(pdf);
  } catch (err) {
    next(err);
  }
}

export async function revokeCertificate(req, res, next) {
  try {
    const { revokeCertificateRecord } = await import('../services/certificateRevokeService.js');
    const certId = decodeURIComponent(req.params.certificateId).trim().toUpperCase();
    const { reason } = req.body;
    const certificate = await Certificate.findOne({ certificateId: certId });
    const updated = await revokeCertificateRecord({
      certificate,
      reason: reason || 'Revoked by administrator',
      userId: req.user._id,
      ipAddress: req.ip,
    });
    return ok(res, updated);
  } catch (err) {
    if (err.status) return fail(res, err.message, err.status);
    next(err);
  }
}

function normalizeActionToken(raw) {
  return String(raw).trim().toUpperCase().replace(/[\s-]+/g, '_');
}

export async function listAuditLogs(req, res) {
  const limit = Math.min(Number(req.query.limit) || 150, 500);
  const action = req.query.action ? String(req.query.action).trim() : '';
  const q = req.query.q ? String(req.query.q).trim() : '';
  const view = req.query.view ? String(req.query.view).trim().toLowerCase() : '';

  const filter = {};
  const and = [];

  if (view === 'pending' || view === 'pending_approvals') {
    and.push({
      action: { $in: ['INSTITUTION_REGISTRATION_REQUEST', 'ISSUER_REGISTRATION_REQUEST'] },
    });
  } else if (view === 'verifications' || view === 'verification') {
    and.push({ action: 'VERIFICATION_REQUEST' });
  } else if (action) {
    const norm = normalizeActionToken(action);
    if (norm === 'PENDING' || norm === 'PENDING_APPROVALS') {
      and.push({
        action: { $in: ['INSTITUTION_REGISTRATION_REQUEST', 'ISSUER_REGISTRATION_REQUEST'] },
      });
    } else if (norm === 'VERIFICATION' || norm === 'VERIFICATION_REQUEST') {
      and.push({ action: 'VERIFICATION_REQUEST' });
    } else {
      and.push({ action: new RegExp(escapeRegex(norm), 'i') });
    }
  }

  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    and.push({
      $or: [
        { certificateId: rx },
        { action: rx },
        { ipAddress: rx },
        { 'details.outcome': rx },
        { 'details.issuerEmail': rx },
        { 'details.name': rx },
      ],
    });
  }

  if (and.length === 1) {
    Object.assign(filter, and[0]);
  } else if (and.length > 1) {
    filter.$and = and;
  }

  const rows = await AuditLog.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('institutionId', 'name')
    .lean();

  const items = await Promise.all(
    rows.map(async (row) => {
      if (!row.userId) return row;
      const acc = await findAccountById(row.userId, row.accountType || null);
      if (!acc) return row;
      return {
        ...row,
        userId: {
          _id: acc._id,
          email: acc.email,
          fullName: acc.fullName,
          role: acc.role,
          accountType: acc.role,
        },
      };
    })
  );

  return ok(res, items);
}