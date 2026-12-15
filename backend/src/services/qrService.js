import QRCode from 'qrcode';
import { env } from '../config/env.js';

/** Public page URL (optional secondary link on PDF). */
export function verificationUrl(certificateId) {
  const base = env.publicAppUrl.replace(/\/$/, '');
  return `${base}/verify/${encodeURIComponent(certificateId)}`;
}

function normalizeCertId(certificateId) {
  return String(certificateId || '').trim().toUpperCase();
}

/**
 * QR content:
 * - If PUBLIC_APP_URL is reachable from phones (not localhost), encode verify URL (ID is in the path).
 * - Otherwise encode labeled text CERTIFICATE-ID:VC-… so scanners show copyable text (not localhost).
 */
export function qrPayload(certificateId) {
  const id = normalizeCertId(certificateId);
  if (!id) return '';

  const base = env.publicAppUrl.replace(/\/$/, '');
  const isLocalOnly = /^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?$/i.test(base);

  if (!isLocalOnly) {
    return `${base}/verify/${encodeURIComponent(id)}`;
  }

  return `CERTIFICATE-ID:${id}`;
}

const QR_OPTIONS = {
  errorCorrectionLevel: 'H',
  margin: 3,
  width: 600,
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