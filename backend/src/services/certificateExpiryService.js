import { logAudit } from './auditService.js';

/** True if today is after the expiry calendar day (end of that day, UTC). */
export function isExpiryElapsed(expiryDate) {
  if (!expiryDate) return false;
  const end = new Date(expiryDate);
  if (Number.isNaN(end.getTime())) return false;
  end.setUTCHours(23, 59, 59, 999);
  return Date.now() > end.getTime();
}

/**
 * When expiry date has passed, set status to `expired` (invalid for verification, like revocation).
 * @returns {boolean} whether the document was updated
 */
export async function applyAutomaticExpiry(certificate, { ipAddress } = {}) {
  if (!certificate || certificate.status !== 'active') return false;
  if (!isExpiryElapsed(certificate.expiryDate)) return false;

  certificate.status = 'expired';
  certificate.revocationReason = 'Automatically expired on expiry date';
  await certificate.save();

  await logAudit({
    action: 'CERTIFICATE_AUTO_EXPIRED',
    certificateId: certificate.certificateId,
    institutionId: certificate.institutionId,
    details: { expiryDate: certificate.expiryDate },
    ipAddress,
  });

  return true;
}