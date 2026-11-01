import { Router } from 'express';
import { z } from 'zod';
import { runCodeExecution } from '../controllers/codeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { codeRateLimiter } from '../middleware/codeRateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

// POST /api/v1/code/execute
router.post('/execute', protect, codeRateLimiter, validateRequest({
	body: z.object({
		code: z.string().trim().min(1).max(100_000),
		language: z.string().max(30).optional(),
		input: z.string().max(10_000).optional()
	}).strict()
}), runCodeExecution);

export default router;
