import QRCode from 'qrcode';
import { env } from '../config/env.js';

export function verificationUrl(certificateId) {
  const base = env.publicAppUrl.replace(/\/$/, '');
  return `${base}/verify/${encodeURIComponent(certificateId)}`;
}

export async function generateQrDataUrl(certificateId) {
  const url = verificationUrl(certificateId);
  return QRCode.toDataURL(url, { margin: 1, width: 200 });
}