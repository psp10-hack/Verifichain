import crypto from 'crypto';

export function generateCertificateId() {
  const segment = crypto.randomBytes(12).toString('hex').toUpperCase();
  return `VC-${segment}`;
}