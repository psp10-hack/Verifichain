import { Router } from 'express';
import { verifyPublic, verifyUpload, downloadPublicPdf } from '../controllers/verifyController.js';
import { verifyLimiter } from '../middleware/rateLimit.js';
import { certificateUpload } from '../middleware/upload.js';

const router = Router();

router.post('/upload', verifyLimiter, certificateUpload.single('certificate'), verifyUpload);
router.get('/:certificateId/pdf', verifyLimiter, downloadPublicPdf);
router.get('/:certificateId', verifyLimiter, verifyPublic);

export default router;