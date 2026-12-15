import { Certificate } from '../models/Certificate.js';
import { Institution } from '../models/Institution.js';
import { evaluateCertificate, publicCertificateView } from '../services/verificationService.js';
import { generateQrDataUrl, generateQrPngBuffer, verificationUrl } from '../services/qrService.js';
import { buildCertificatePdf } from '../services/pdfService.js';
import { extractCertificateIdFromUpload } from '../services/uploadVerifyService.js';
import { logAudit } from '../services/auditService.js';
import { ok, fail } from '../utils/apiResponse.js';

async function buildVerifyPayload(certificate, certificateId, ipAddress, { fromUpload = false } = {}) {
  const evaluation = await evaluateCertificate(certificate, { ipAddress });
  const view = certificate ? publicCertificateView(certificate) : null;
  let qrCodeDataUrl = null;
  if (certificate && evaluation.outcome === 'VALID') {
    qrCodeDataUrl = await generateQrDataUrl(certificate.certificateId);
  }
  const payload = {
    outcome: evaluation.outcome,
    message: evaluation.message,
    certificate: view,
    qrCodeDataUrl,
    verifyUrl: certificate ? verificationUrl(certificate.certificateId) : null,
    fromUpload,
    ...(fromUpload && certificateId ? { extractedCertificateId: certificateId } : {}),
  };

  await logAudit({
    action: 'VERIFICATION_REQUEST',
    certificateId: certificateId || null,
    details: { outcome: evaluation.outcome },
    ipAddress,
  });

  return payload;
}

export async function verifyPublic(req, res, next) {
  try {
    const certificateId = req.params.certificateId?.trim().toUpperCase();
    const certificate = await Certificate.findOne({ certificateId }).populate(
      'institutionId',
      'name status'
    );
    const payload = await buildVerifyPayload(certificate, certificateId, req.ip);
    return ok(res, payload);
  } catch (err) {
    next(err);
  }
}

export async function verifyUpload(req, res, next) {
  try {
    if (!req.file) {
      return fail(res, 'Please upload a certificate PDF or image');
    }
    const certificateId = await extractCertificateIdFromUpload(req.file.buffer, req.file.mimetype);
    const certificate = await Certificate.findOne({ certificateId }).populate(
      'institutionId',
      'name status'
    );
    const payload = await buildVerifyPayload(certificate, certificateId, req.ip, { fromUpload: true });
    return ok(res, {
      ...payload,
      message: payload.message || `Extracted certificate ID: ${certificateId}`,
    });
  } catch (err) {
    return fail(res, err.message || 'Upload verification failed', 400);
  }
}

export async function downloadQrPng(req, res, next) {
  try {
    const certificateId = req.params.certificateId?.trim().toUpperCase();
    const certificate = await Certificate.findOne({ certificateId });
    if (!certificate) {
      return fail(res, 'Certificate not found', 404);
    }
    const png = await generateQrPngBuffer(certificateId);
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('Content-Disposition', `inline; filename="${certificateId}-qr.png"`);
    return res.send(png);
  } catch (err) {
    next(err);
  }
}

export async function downloadPublicPdf(req, res, next) {
  try {
    const certificateId = req.params.certificateId?.trim().toUpperCase();
    const certificate = await Certificate.findOne({ certificateId }).populate('institutionId', 'name');

    if (!certificate) {
      return fail(res, 'Certificate not found', 404);
    }

    const evaluation = await evaluateCertificate(certificate, { ipAddress: req.ip });
    if (evaluation.outcome !== 'VALID' && evaluation.outcome !== 'EXPIRED') {
      return fail(res, `Cannot download: ${evaluation.outcome}`, 400);
    }

    const institution = certificate.institutionId?._id
      ? await Institution.findById(certificate.institutionId._id).select('name logoContentType logoData')
      : null;

    const pdf = await buildCertificatePdf({
      certificate,
      institutionName: institution?.name || certificate.institutionId?.name || 'Institution',
      institution,
    });

    await logAudit({
      action: 'CERTIFICATE_DOWNLOAD',
      certificateId,
      ipAddress: req.ip,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${certificateId}.pdf"`);
    return res.send(pdf);
  } catch (err) {
    next(err);
  }
}