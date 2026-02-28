/**
 * Auth Routes — TypeScript
 * -------------------------
 * Maps URL patterns to auth controller functions.
 * Routes are the "traffic directors" in MVC — no business logic here.
 */

import { Router } from 'express';
import { register, login, getMe } from '../controllers/authController';
import authMiddleware from '../middleware/authMiddleware';

const router = Router();

// POST /api/auth/register — Create account (public)
router.post('/register', register);

// POST /api/auth/login — Login and get JWT (public)
router.post('/login', login);

// GET /api/auth/me — Get current user (protected)
router.get('/me', authMiddleware, getMe);

export default router;
