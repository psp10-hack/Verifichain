import QRCode from 'qrcode';
import { env } from '../config/env.js';

/** Public page URL (optional secondary link on PDF). */
export function verificationUrl(certificateId) {
  const base = env.publicAppUrl.replace(/\/$/, '');
  return `${base}/verify/${encodeURIComponent(certificateId)}`;
}

/**
 * QR payload is the certificate ID so phone scanners show the ID directly.
 * Users can paste the ID on the verify page or open the printed URL below the QR.
 */
export function qrPayload(certificateId) {
  return String(certificateId).trim().toUpperCase();
}

export async function generateQrDataUrl(certificateId) {
  const payload = qrPayload(certificateId);
  return QRCode.toDataURL(payload, { margin: 1, width: 220, errorCorrectionLevel: 'M' });
}