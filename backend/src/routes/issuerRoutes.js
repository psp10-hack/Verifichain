import { Router } from 'express';
import {
  issuerDashboard,
  certificateFormOptions,
  issueCertificate,
  listInstitutionCertificates,
  getCertificate,
  revokeCertificate,
  downloadPdf,
  listTeamIssuers,
  requestTeamIssuer,
} from '../controllers/issuerController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, requireRoles('issuer'));

router.get('/certificate-options', certificateFormOptions);
router.get('/dashboard', issuerDashboard);
router.post('/certificates', issueCertificate);
router.get('/certificates', listInstitutionCertificates);
router.get('/certificates/:certificateId', getCertificate);
router.post('/certificates/:certificateId/revoke', revokeCertificate);
router.get('/certificates/:certificateId/pdf', downloadPdf);
router.get('/team-issuers', listTeamIssuers);
router.post('/team-issuers', requestTeamIssuer);

export default router;