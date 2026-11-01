import multer from 'multer';
import os from 'node:os';
import path from 'node:path';
import ApiError from '../utils/ApiError.js';
import { AUDIO_ALLOWED_MIME_TYPES, MAX_AUDIO_UPLOAD_BYTES } from '../config/constants.js';

const upload = multer({
  dest: path.join(os.tmpdir(), 'ai_interviewer_audio'),
  limits: {
    fileSize: MAX_AUDIO_UPLOAD_BYTES,
    files: 1,
    fields: 0,
    parts: 1
  },
  fileFilter: (_req, file, callback) => {
    if (!AUDIO_ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return callback(new ApiError(400, 'Unsupported audio MIME type.'));
    }
    callback(null, true);
  }
});

export const uploadSingleAudio = (req, res, next) => upload.single('audio')(req, res, error => {
  if (!error) return next();
  if (error instanceof multer.MulterError) {
    const isSizeLimit = error.code === 'LIMIT_FILE_SIZE';
    return next(new ApiError(
      isSizeLimit ? 413 : 400,
      isSizeLimit ? 'Audio upload exceeds the 10 MB size limit.' : 'Invalid audio upload.'
    ));
  }
  next(error);
});

export default uploadSingleAudio;