import { AuditLog } from '../models/AuditLog.js';

export async function logAudit({ userId = null, action, certificateId = null, institutionId = null, details = {}, ipAddress = '' }) {
  const safeDetails = { ...details };
  delete safeDetails.password;
  delete safeDetails.token;
  delete safeDetails.passwordHash;

  await AuditLog.create({
    userId,
    action,
    certificateId,
    institutionId,
    details: safeDetails,
    ipAddress,
  });
}