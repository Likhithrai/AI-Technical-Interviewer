import { Router } from 'express';
import { z } from 'zod';
import {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  getCurrentUser
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();
const registerBody = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().email().max(254),
  password: z.string().min(6).max(128)
}).strict();
const loginBody = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(128)
}).strict();
const refreshBody = z.object({
  refreshToken: z.string().min(1).max(4096).optional()
}).strict();

// Public routes
router.post('/register', authRateLimiter, validateRequest({ body: registerBody }), registerUser);
router.post('/login', authRateLimiter, validateRequest({ body: loginBody }), loginUser);
router.post('/refresh-token', authRateLimiter, validateRequest({ body: refreshBody }), refreshAccessToken);

// Protected routes
router.post('/logout', protect, validateRequest(), logoutUser);
router.get('/me', protect, validateRequest(), getCurrentUser);

export default router;
