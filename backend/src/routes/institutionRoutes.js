import { Router } from 'express';
import {
  publicRegisterInstitution,
  registrationStatus,
} from '../controllers/institutionController.js';

const router = Router();

router.get('/registration-status', registrationStatus);
router.post('/register', publicRegisterInstitution);

export default router;