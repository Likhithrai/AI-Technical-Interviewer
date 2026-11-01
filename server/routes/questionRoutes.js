import { Router } from 'express';
import { z } from 'zod';
import { getQuestions, seedQuestions } from '../controllers/questionController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

router.get('/', protect, validateRequest({
	query: z.object({
		category: z.string().max(100).optional(),
		difficulty: z.string().max(30).optional(),
		limit: z.string().regex(/^[1-9]\d{0,2}$/).optional()
	}).strict()
}), getQuestions);
router.post('/seed', protect, authorize('admin'), validateRequest(), seedQuestions);

export default router;
