import { Certificate } from '../models/Certificate.js';
import { buildCertificatePdf } from '../services/pdfService.js';
import { generateQrDataUrl, verificationUrl } from '../services/qrService.js';
import { logAudit } from '../services/auditService.js';
import { ok, fail } from '../utils/apiResponse.js';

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
  const q = req.query.q ? String(req.query.q) : '';
  const filter = { recipientEmail: email };
  if (q) {
    filter.$or = [
      { certificateId: new RegExp(q, 'i') },
      { title: new RegExp(q, 'i') },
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
    certificateId: req.params.certificateId,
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
    const certificate = await Certificate.findOne({
      certificateId: req.params.certificateId,
      recipientEmail: email,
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