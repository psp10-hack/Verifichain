import { Router } from 'express';
import {
  studentDashboard,
  listCertificates,
  getCertificate,
  downloadPdf,
} from '../controllers/studentController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, requireRoles('student'));

router.get('/dashboard', studentDashboard);
router.get('/certificates', listCertificates);
router.get('/certificates/:certificateId', getCertificate);
router.get('/certificates/:certificateId/pdf', downloadPdf);

export default router;