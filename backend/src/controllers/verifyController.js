import { Certificate } from '../models/Certificate.js';
import { evaluateCertificate, publicCertificateView } from '../services/verificationService.js';
import { generateQrDataUrl } from '../services/qrService.js';
import { logAudit } from '../services/auditService.js';
import { ok } from '../utils/apiResponse.js';

export async function verifyPublic(req, res, next) {
  try {
    const certificateId = req.params.certificateId?.trim();
    const certificate = await Certificate.findOne({ certificateId }).populate(
      'institutionId',
      'name status'
    );

    const evaluation = await evaluateCertificate(certificate);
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
    };

    await logAudit({
      action: 'VERIFICATION_REQUEST',
      certificateId: certificateId || null,
      details: { outcome: evaluation.outcome },
      ipAddress: req.ip,
    });

    return ok(res, payload);
  } catch (err) {
    next(err);
  }
}