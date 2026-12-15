import { integrityHashMatches } from './cryptoService.js';
import { applyAutomaticExpiry, isExpiryElapsed } from './certificateExpiryService.js';
import { Institution } from '../models/Institution.js';

export const OUTCOMES = {
  VALID: 'VALID',
  NOT_FOUND: 'INVALID / NOT FOUND',
  TAMPERED: 'TAMPERED',
  REVOKED: 'REVOKED',
  EXPIRED: 'EXPIRED',
  ISSUER_UNVERIFIED: 'ISSUER UNVERIFIED',
};

/**
 * Precedence: not found → tampered → revoked → expired → issuer unverified → valid
 */
export async function evaluateCertificate(certificate, { ipAddress } = {}) {
  if (!certificate) {
    return { outcome: OUTCOMES.NOT_FOUND, message: 'No certificate matches this ID.' };
  }

  await applyAutomaticExpiry(certificate, { ipAddress });

  if (!integrityHashMatches(certificate)) {
    return {
      outcome: OUTCOMES.TAMPERED,
      message: 'Certificate data fails integrity verification.',
    };
  }

  if (certificate.status === 'revoked') {
    return {
      outcome: OUTCOMES.REVOKED,
      message: 'This certificate has been revoked.',
    };
  }

  if (certificate.status === 'expired' || isExpiryElapsed(certificate.expiryDate)) {
    return {
      outcome: OUTCOMES.EXPIRED,
      message: 'This certificate has expired and is no longer valid.',
    };
  }

  const institution = certificate.institutionId?.status
    ? certificate.institutionId
    : await Institution.findById(certificate.institutionId);

  if (!institution || institution.status !== 'approved') {
    return {
      outcome: OUTCOMES.ISSUER_UNVERIFIED,
      message: 'The issuing institution is not currently approved.',
    };
  }

  return {
    outcome: OUTCOMES.VALID,
    message: 'Certificate is authentic and active.',
  };
}

export function publicCertificateView(certificate) {
  const inst = certificate.institutionId;
  return {
    certificateId: certificate.certificateId,
    title: certificate.title,
    courseInfo: certificate.courseInfo || certificate.eventCourse,
    eventCourse: certificate.eventCourse || certificate.courseInfo,
    recipientName: certificate.recipientName,
    issueDate: certificate.issueDate,
    expiryDate: certificate.expiryDate,
    institutionName: inst?.name || 'Unknown institution',
    status: certificate.status,
    revocationReason: certificate.revocationReason || '',
    fontStyle: certificate.fontStyle,
  };
}