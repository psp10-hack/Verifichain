import { Institution } from '../models/Institution.js';

/** Whether an issuer user may authenticate and use issuer APIs. */
export async function issuerAccessAllowed(user) {
  if (user.role !== 'issuer') {
    return user.isActive ? { ok: true } : { ok: false, message: 'Account is deactivated' };
  }
  if (!user.institutionId) {
    return { ok: false, message: 'Issuer is not linked to an institution' };
  }
  const institution = await Institution.findById(user.institutionId);
  if (!institution || institution.status !== 'approved') {
    return {
      ok: false,
      message: 'Your institution is awaiting administrator approval. Sign in again after approval.',
    };
  }
  if (user.issuerApprovalStatus === 'pending') {
    return {
      ok: false,
      message: 'Your issuer account is awaiting administrator approval.',
    };
  }
  if (user.issuerApprovalStatus === 'rejected') {
    return { ok: false, message: 'Your issuer application was rejected. Contact the platform admin.' };
  }
  if (!user.isActive) {
    return { ok: false, message: 'Account is deactivated' };
  }
  return { ok: true };
}