import { Router } from 'express';
import { transcribeVoiceRecording } from '../controllers/speechController.js';
import { protect } from '../middleware/authMiddleware.js';
import { transcriptionRateLimiter } from '../middleware/rateLimiter.js';
import { uploadSingleAudio } from '../middleware/audioUpload.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

// POST /api/v1/speech/transcribe
router.post(
  '/transcribe',
  protect,
  validateRequest(),
  transcriptionRateLimiter,
  uploadSingleAudio,
  validateRequest(),
  transcribeVoiceRecording
);

export default router;
