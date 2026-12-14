import { Certificate } from '../models/Certificate.js';
import { Institution } from '../models/Institution.js';
import { generateCertificateId } from '../utils/certificateId.js';
import { computeIntegrityHash } from '../services/cryptoService.js';
import { generateQrDataUrl, verificationUrl } from '../services/qrService.js';
import { buildCertificatePdf } from '../services/pdfService.js';
import { logAudit } from '../services/auditService.js';
import { ok, fail } from '../utils/apiResponse.js';

async function ensureApprovedIssuer(req, res) {
  if (!req.user.institutionId) {
    fail(res, 'Issuer is not linked to an institution', 403);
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
    const [total, active, revoked] = await Promise.all([
      Certificate.countDocuments({ institutionId }),
      Certificate.countDocuments({ institutionId, status: 'active' }),
      Certificate.countDocuments({ institutionId, status: 'revoked' }),
    ]);
    return ok(res, { institution, stats: { total, active, revoked } });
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
      issueDate,
      expiryDate,
    } = req.body;

    if (!recipientName || !recipientEmail || !title || !issueDate) {
      return fail(res, 'Recipient name, email, title, and issue date are required');
    }

    const certificateId = generateCertificateId();
    const issue = new Date(issueDate);
    const expiry = expiryDate ? new Date(expiryDate) : null;

    const integrityHash = computeIntegrityHash({
      certificateId,
      recipientName,
      recipientEmail,
      institutionId: institution._id,
      title,
      description,
      courseInfo,
      issueDate: issue,
      expiryDate: expiry,
    });

    const certificate = await Certificate.create({
      certificateId,
      recipientName,
      recipientEmail,
      title,
      description: description || '',
      courseInfo: courseInfo || '',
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
    return ok(res, items);
  } catch (err) {
    next(err);
  }
}

export async function getCertificate(req, res, next) {
  try {
    const certificate = await Certificate.findOne({
      certificateId: req.params.certificateId,
      institutionId: req.user.institutionId,
    }).populate('institutionId', 'name status');

    if (!certificate) return fail(res, 'Certificate not found', 404);
    return ok(res, certificate);
  } catch (err) {
    next(err);
  }
}

export async function revokeCertificate(req, res, next) {
  try {
    const { reason } = req.body;
    const certificate = await Certificate.findOne({
      certificateId: req.params.certificateId,
      institutionId: req.user.institutionId,
    });

    if (!certificate) return fail(res, 'Certificate not found', 404);
    if (certificate.status === 'revoked') {
      return fail(res, 'Certificate is already revoked');
    }

    certificate.status = 'revoked';
    certificate.revokedAt = new Date();
    certificate.revocationReason = reason || 'Revoked by issuer';
    certificate.revokedByUserId = req.user._id;
    await certificate.save();

    await logAudit({
      userId: req.user._id,
      action: 'CERTIFICATE_REVOKED',
      certificateId: certificate.certificateId,
      institutionId: req.user.institutionId,
      details: { reason: certificate.revocationReason },
      ipAddress: req.ip,
    });

    return ok(res, certificate);
  } catch (err) {
    next(err);
  }
}

export async function downloadPdf(req, res, next) {
  try {
    const certificate = await Certificate.findOne({
      certificateId: req.params.certificateId,
      institutionId: req.user.institutionId,
    }).populate('institutionId', 'name');

    if (!certificate) return fail(res, 'Certificate not found', 404);

    const pdf = await buildCertificatePdf({
      certificate,
      institutionName: certificate.institutionId.name,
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