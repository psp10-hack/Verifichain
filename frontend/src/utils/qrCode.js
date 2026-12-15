import QRCode from 'qrcode';

/** QR always encodes the certificate ID only (unique per credential). Never a URL. */
export function qrPayloadForCertificate(certificateId) {
  return String(certificateId || '').trim().toUpperCase();
}

export async function qrDataUrlForCertificate(certificateId) {
  const payload = qrPayloadForCertificate(certificateId);
  if (!payload || payload === 'PREVIEW') {
    return null;
  }
  return QRCode.toDataURL(payload, { margin: 1, width: 220, errorCorrectionLevel: 'M' });
}