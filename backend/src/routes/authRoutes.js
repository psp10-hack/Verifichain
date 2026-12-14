import { Router } from 'express';
import { login, logout, me, registerStudent, updateProfile } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.post('/register', registerStudent);
router.post('/login', loginLimiter, login);
router.post('/logout', logout);
router.get('/me', authenticate, me);
router.patch('/profile', authenticate, updateProfile);

export default router;