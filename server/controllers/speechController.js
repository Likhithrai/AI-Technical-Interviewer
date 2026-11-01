import { transcribeAudio } from '../services/speechToTextService.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';
import { MAX_AUDIO_UPLOAD_BYTES } from '../config/constants.js';

/**
 * @desc    Transcribe uploaded audio file to text
 * @route   POST /api/v1/speech/transcribe
 * @access  Private (JWT Auth Required)
 */
export const transcribeVoiceRecording = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new ApiError(400, 'Audio file upload is required.'));
    }

    if (req.file.size > MAX_AUDIO_UPLOAD_BYTES) {
      return next(new ApiError(413, 'Audio file exceeds the 10 MB upload limit.'));
    }

    const result = await transcribeAudio(req.file.path, req.file.mimetype);

    res.status(200).json(new ApiResponse(200, result, 'Audio transcribed successfully'));
  } catch (error) {
    next(error);
  }
};

export default { transcribeVoiceRecording };
