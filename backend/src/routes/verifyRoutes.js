import { Router } from 'express';
import multer from 'multer';
import { verifyPublic, verifyUpload, downloadPublicPdf, downloadQrPng } from '../controllers/verifyController.js';
import { verifyLimiter } from '../middleware/rateLimit.js';
import { certificateUpload } from '../middleware/upload.js';
import { fail } from '../utils/apiResponse.js';

const router = Router();

function handleCertificateUpload(req, res, next) {
  certificateUpload.single('certificate')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      return fail(res, err.code === 'LIMIT_FILE_SIZE' ? 'File too large (max 8MB)' : err.message, 400);
    }
    return fail(res, err.message || 'Upload failed', 400);
  });
}

router.post('/upload', verifyLimiter, handleCertificateUpload, verifyUpload);
router.get('/:certificateId/qr.png', verifyLimiter, downloadQrPng);
router.get('/:certificateId/pdf', verifyLimiter, downloadPublicPdf);
router.get('/:certificateId', verifyLimiter, verifyPublic);

export default router;