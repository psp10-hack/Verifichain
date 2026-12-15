import { Router } from 'express';
import {
  dashboardStats,
  listInstitutions,
  registerInstitution,
  updateInstitutionStatus,
  createIssuer,
  listIssuers,
  listPendingIssuers,
  updateIssuerApproval,
  listUsers,
  setUserActive,
  listAllCertificates,
  revokeCertificate,
  downloadCertificatePdf,
  listAuditLogs,
} from '../controllers/adminController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, requireRoles('admin'));

router.get('/dashboard', dashboardStats);
router.get('/institutions', listInstitutions);
router.post('/institutions', registerInstitution);
router.patch('/institutions/:id/status', updateInstitutionStatus);
router.post('/issuers', createIssuer);
router.get('/issuers/pending', listPendingIssuers);
router.get('/issuers', listIssuers);
router.patch('/issuers/:id/approval', updateIssuerApproval);
router.get('/users', listUsers);
router.patch('/users/:id/active', setUserActive);
router.get('/certificates', listAllCertificates);
router.get('/certificates/:certificateId/pdf', downloadCertificatePdf);
router.post('/certificates/:certificateId/revoke', revokeCertificate);
router.get('/audit-logs', listAuditLogs);

export default router;