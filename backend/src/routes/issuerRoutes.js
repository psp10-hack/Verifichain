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
  getInstitutionBranding,
  uploadInstitutionLogo,
} from '../controllers/issuerController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';
import { institutionLogoUpload } from '../middleware/upload.js';

const router = Router();

router.use(authenticate, requireRoles('issuer'));

router.get('/certificate-options', certificateFormOptions);
router.get('/institution/branding', getInstitutionBranding);
router.post('/institution/logo', institutionLogoUpload.single('logo'), uploadInstitutionLogo);
router.get('/dashboard', issuerDashboard);
router.post('/certificates', issueCertificate);
router.get('/certificates', listInstitutionCertificates);
router.get('/certificates/:certificateId', getCertificate);
router.post('/certificates/:certificateId/revoke', revokeCertificate);
router.get('/certificates/:certificateId/pdf', downloadPdf);
router.get('/team-issuers', listTeamIssuers);
router.post('/team-issuers', requestTeamIssuer);

export default router;