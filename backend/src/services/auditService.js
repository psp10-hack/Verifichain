import { AuditLog } from '../models/AuditLog.js';

export async function logAudit({
  userId = null,
  accountType = '',
  action,
  certificateId = null,
  institutionId = null,
  details = {},
  ipAddress = '',
}) {
  const safeDetails = { ...details };
  delete safeDetails.password;
  delete safeDetails.token;
  delete safeDetails.passwordHash;

  const typeFromDetails = safeDetails.accountType;
  if (typeFromDetails) delete safeDetails.accountType;

  await AuditLog.create({
    userId,
    accountType: accountType || typeFromDetails || '',
    action,
    certificateId,
    institutionId,
    details: safeDetails,
    ipAddress,
  });
}