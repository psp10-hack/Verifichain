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

const QR_OPTIONS = {
  errorCorrectionLevel: 'H',
  margin: 2,
  width: 512,
};

export async function generateQrDataUrl(certificateId) {
  const payload = qrPayload(certificateId);
  if (!payload) throw new Error('Certificate ID is required for QR');
  return QRCode.toDataURL(payload, QR_OPTIONS);
}

/** PNG buffer for PDF embed and GET /qr.png (phones scan the certificate ID text). */
export async function generateQrPngBuffer(certificateId) {
  const payload = qrPayload(certificateId);
  if (!payload) throw new Error('Certificate ID is required for QR');
  return QRCode.toBuffer(payload, { type: 'png', ...QR_OPTIONS });
}