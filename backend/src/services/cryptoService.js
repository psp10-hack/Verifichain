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

/** Optional HMAC for signed verification tokens; secret stays server-side only. */
export function signVerificationToken(certificateId) {
  return crypto.createHmac('sha256', env.hmacSecret).update(certificateId).digest('hex');
}