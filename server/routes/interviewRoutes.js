import { Router } from 'express';
import { z } from 'zod';
import {
  startInterviewSession,
  saveQuestionAnswer,
  completeInterviewSession,
  getInterviewStats,
  downloadInterviewReport,
  getInterviewById,
  getUserInterviews
} from '../controllers/interviewController.js';
import { protect } from '../middleware/authMiddleware.js';
import { evaluationRateLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();
const interviewIdParams = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i)
}).strict();

// Protect all interview endpoints with JWT auth
router.use(protect);

router.get('/stats', validateRequest(), getInterviewStats);
router.post('/start', validateRequest({
  body: z.object({ role: z.string().trim().min(1).max(120).optional() }).strict()
}), startInterviewSession);
router.post('/:id/answer', validateRequest({
  params: interviewIdParams,
  body: z.object({
    questionId: z.string().trim().min(1).max(100),
    answer: z.string().max(20_000),
    prompt: z.string().max(20_000).optional(),
    type: z.string().max(30).optional()
  }).strict()
}), saveQuestionAnswer);
router.post('/:id/complete', evaluationRateLimiter, validateRequest({
  params: interviewIdParams
}), completeInterviewSession);
router.get('/:id/report', validateRequest({ params: interviewIdParams }), downloadInterviewReport);
router.get('/:id', validateRequest({ params: interviewIdParams }), getInterviewById);
router.get('/', validateRequest(), getUserInterviews);

export default router;
