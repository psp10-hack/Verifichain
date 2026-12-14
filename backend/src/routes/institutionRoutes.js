import { Router } from 'express';
import { publicRegisterInstitution } from '../controllers/institutionController.js';

const router = Router();

router.post('/register', publicRegisterInstitution);

export default router;