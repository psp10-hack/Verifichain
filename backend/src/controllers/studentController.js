import { Certificate } from '../models/Certificate.js';
import { buildCertificatePdf } from '../services/pdfService.js';
import { generateQrDataUrl, verificationUrl } from '../services/qrService.js';
import { logAudit } from '../services/auditService.js';
import { Institution } from '../models/Institution.js';
import { ok, fail } from '../utils/apiResponse.js';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function studentDashboard(req, res) {
  const email = req.user.email.toLowerCase();
  const certificates = await Certificate.find({ recipientEmail: email })
    .populate('institutionId', 'name status')
    .sort({ issueDate: -1 });

  return ok(res, {
    count: certificates.length,
    certificates,
  });
}

export async function listCertificates(req, res) {
  const email = req.user.email.toLowerCase();
  const q = req.query.q != null ? String(req.query.q).trim() : '';
  const filter = { recipientEmail: email };
  if (q) {
    const upper = q.toUpperCase();
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [
      { certificateId: upper },
      { certificateId: rx },
      { title: rx },
      { eventCourse: rx },
      { recipientName: rx },
    ];
  }
  const items = await Certificate.find(filter)
    .populate('institutionId', 'name status')
    .sort({ issueDate: -1 });
  return ok(res, items);
}

export async function getCertificate(req, res) {
  const email = req.user.email.toLowerCase();
  const certificate = await Certificate.findOne({
    certificateId: decodeURIComponent(req.params.certificateId).trim().toUpperCase(),
    recipientEmail: email,
  }).populate('institutionId', 'name status');

  if (!certificate) return fail(res, 'Certificate not found', 404);

  const qrCodeDataUrl = await generateQrDataUrl(certificate.certificateId);
  return ok(res, {
    certificate,
    verifyUrl: verificationUrl(certificate.certificateId),
    qrCodeDataUrl,
  });
}

export async function downloadPdf(req, res, next) {
  try {
    const email = req.user.email.toLowerCase();
    const certId = decodeURIComponent(req.params.certificateId).trim().toUpperCase();
    const certificate = await Certificate.findOne({
      certificateId: certId,
      recipientEmail: email,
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