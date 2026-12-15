/** QR always encodes the certificate ID only (unique per credential). Never a URL. */
export function qrPayloadForCertificate(certificateId) {
  return String(certificateId || '').trim().toUpperCase();
}

/** Server-rendered PNG — works even if the `qrcode` npm package is missing on the client. */
export function qrPngApiUrl(certificateId) {
  const payload = qrPayloadForCertificate(certificateId);
  if (!payload || payload === 'PREVIEW') return null;
  return `/api/verify/${encodeURIComponent(payload)}/qr.png`;
}