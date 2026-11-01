import { Router } from 'express';
import multer from 'multer';
import os from 'os';
import path from 'path';
import { transcribeVoiceRecording } from '../controllers/speechController.js';
import { protect } from '../middleware/authMiddleware.js';
import { transcriptionRateLimiter } from '../middleware/rateLimiter.js';
import ApiError from '../utils/ApiError.js';
import { MAX_AUDIO_UPLOAD_BYTES } from '../config/constants.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

// Configure multer temporary upload storage
const upload = multer({
  dest: path.join(os.tmpdir(), 'ai_interviewer_audio'),
  limits: {
    fileSize: MAX_AUDIO_UPLOAD_BYTES,
    files: 1
  },
  fileFilter: (_req, file, callback) => {
    if (!file.mimetype.startsWith('audio/')) {
      return callback(null, false);
    }
    callback(null, true);
  }
});

const uploadAudio = (req, res, next) => upload.single('audio')(req, res, error => {
  if (!error) return next();
  if (error instanceof multer.MulterError) {
    const isSizeLimit = error.code === 'LIMIT_FILE_SIZE';
    return next(new ApiError(
      isSizeLimit ? 413 : 400,
      isSizeLimit ? 'Audio file exceeds the 10 MB upload limit.' : 'Invalid audio upload.'
    ));
  }
  next(error);
});

// POST /api/v1/speech/transcribe
router.post(
  '/transcribe',
  protect,
  validateRequest(),
  transcriptionRateLimiter,
  uploadAudio,
  validateRequest(),
  transcribeVoiceRecording
);

export default router;
