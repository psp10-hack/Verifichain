import { Router } from 'express';
import { verifyPublic } from '../controllers/verifyController.js';
import { verifyLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.get('/:certificateId', verifyLimiter, verifyPublic);

export default router;