import { Certificate } from '../models/Certificate.js';
import { logAudit } from './auditService.js';

export async function revokeCertificateRecord({
  certificate,
  reason,
  userId,
  ipAddress,
}) {
  if (!certificate) {
    const err = new Error('Certificate not found');
    err.status = 404;
    throw err;
  }
  if (certificate.status === 'revoked') {
    const err = new Error('Certificate is already revoked');
    err.status = 400;
    throw err;
  }

  certificate.status = 'revoked';
  certificate.revokedAt = new Date();
  certificate.revocationReason = reason || 'Revoked by authorized user';
  certificate.revokedByUserId = userId;
  await certificate.save();

  await logAudit({
    userId,
    action: 'CERTIFICATE_REVOKED',
    certificateId: certificate.certificateId,
    institutionId: certificate.institutionId,
    details: { reason: certificate.revocationReason },
    ipAddress,
  });

  return certificate;
}