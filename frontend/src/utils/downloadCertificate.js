import { downloadWithAuth } from '../api/client';

/** Role-based PDF export (no need to open public Verify first). */
export function certificatePdfApiPath(certificateId, role) {
  const id = encodeURIComponent(String(certificateId).trim().toUpperCase());
  switch (role) {
    case 'admin':
      return `/admin/certificates/${id}/pdf`;
    case 'issuer':
      return `/issuer/certificates/${id}/pdf`;
    case 'student':
      return `/student/certificates/${id}/pdf`;
    default:
      return `/verify/${id}/pdf`;
  }
}

export async function downloadCertificatePdf(certificateId, { role, token } = {}) {
  const path = certificatePdfApiPath(certificateId, role);
  const file = `${String(certificateId).trim().toUpperCase()}.pdf`;
  await downloadWithAuth(path, token, file);
}