import { Router } from 'express';
import { register, login, getMe } from '../controllers/authController';
import authMiddleware from '../middleware/authMiddleware';

const router = Router();

// Create account (public)
router.post('/register', register);

// Login and get JWT (public)
router.post('/login', login);

// Get current user (protected)
router.get('/me', authMiddleware, getMe);

export default router;
