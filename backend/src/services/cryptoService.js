import crypto from 'crypto';
import { env } from '../config/env.js';

/** Stable JSON serialization for integrity hashing (not encryption). */
export function canonicalCertificatePayload(fields) {
  const payload = {
    certificateId: fields.certificateId,
    recipientName: fields.recipientName,
    recipientEmail: String(fields.recipientEmail).toLowerCase().trim(),
    institutionId: String(fields.institutionId),
    title: fields.title,
    description: fields.description || '',
    courseInfo: fields.courseInfo || fields.eventCourse || '',
    eventCourse: fields.eventCourse || fields.courseInfo || '',
    mobile: fields.mobile || '',
    fontStyle: fields.fontStyle || '',
    issueDate: formatDate(fields.issueDate),
    expiryDate: fields.expiryDate ? formatDate(fields.expiryDate) : '',
  };
  return JSON.stringify(payload);
}

function formatDate(value) {
  const d = value instanceof Date ? value : new Date(value);
  return d.toISOString().slice(0, 10);
}

export function computeIntegrityHash(fields) {
  const canonical = canonicalCertificatePayload(fields);
  return crypto.createHash('sha256').update(canonical, 'utf8').digest('hex');
}

/** Fields used for integrity hash — must match issuance (`issuerController`). */
export function certificateFieldsForHash(certificate) {
  const institutionId = certificate.institutionId?._id || certificate.institutionId;
  return {
    certificateId: certificate.certificateId,
    recipientName: certificate.recipientName,
    recipientEmail: certificate.recipientEmail,
    institutionId,
    title: certificate.title,
    description: certificate.description || '',
    courseInfo: certificate.courseInfo || certificate.eventCourse || '',
    eventCourse: certificate.eventCourse || certificate.courseInfo || '',
    mobile: certificate.mobile || '',
    fontStyle: certificate.fontStyle || '',
    issueDate: certificate.issueDate,
    expiryDate: certificate.expiryDate,
  };
}

/**
 * True if stored hash matches canonical data (includes legacy fontStyle='' seeds).
 */
export function integrityHashMatches(certificate) {
  const fields = certificateFieldsForHash(certificate);
  if (computeIntegrityHash(fields) === certificate.integrityHash) return true;
  if (fields.fontStyle === 'Playfair Display') {
    if (computeIntegrityHash({ ...fields, fontStyle: '' }) === certificate.integrityHash) return true;
  }
  return false;
}

/** Optional HMAC for signed verification tokens; secret stays server-side only. */
export function signVerificationToken(certificateId) {
  return crypto.createHmac('sha256', env.hmacSecret).update(certificateId).digest('hex');
}