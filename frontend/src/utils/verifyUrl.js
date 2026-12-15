export function verificationUrl(certificateId) {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/verify/${encodeURIComponent(certificateId)}`;
  }
  return `/verify/${encodeURIComponent(certificateId)}`;
}