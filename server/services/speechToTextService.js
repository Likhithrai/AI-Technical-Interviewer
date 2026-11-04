import fs from 'node:fs/promises';
import { parseFile } from 'music-metadata';
import logger from '../utils/logger.js';
import ApiError from '../utils/ApiError.js';
import { MAX_AUDIO_DURATION_SECONDS } from '../config/constants.js';
import { isE2eTestMode } from '../config/e2eTestMode.js';

export const transcribeAudio = async (filePath, mimeType = 'audio/webm') => {
  if (isE2eTestMode()) {
    await safeDeleteFile(filePath);
    return { transcript: 'E2E test transcription.', success: true };
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    await safeDeleteFile(filePath);
    throw new ApiError(503, 'Speech transcription is unavailable: OPENAI_API_KEY is not configured.');
  }

  try {
    let metadata;
    try {
      metadata = await parseFile(filePath, { duration: true });
    } catch {
      throw new ApiError(400, 'Uploaded audio file could not be decoded.');
    }
    const duration = metadata.format.duration;
    if (!Number.isFinite(duration) || duration <= 0) {
      throw new ApiError(400, 'Uploaded audio file has no valid duration.');
    }
    if (duration > MAX_AUDIO_DURATION_SECONDS) {
      throw new ApiError(413, `Audio recording exceeds the ${MAX_AUDIO_DURATION_SECONDS}-second limit.`);
    }

    const fileBuffer = await fs.readFile(filePath);
    const formData = new FormData();
    formData.append('file', new Blob([fileBuffer], { type: mimeType }), 'recording.webm');
    formData.append('model', 'whisper-1');

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: formData,
      signal: AbortSignal.timeout(30_000)
    });

    if (!response.ok) {
      logger.warn(`[SpeechToText] Provider returned HTTP ${response.status}.`);
      throw new ApiError(502, `Speech transcription provider returned HTTP ${response.status}.`);
    }

    const data = await response.json();
    if (typeof data.text !== 'string' || !data.text.trim()) {
      throw new ApiError(502, 'Speech transcription provider returned no transcript.');
    }

    return {
      transcript: data.text,
      success: true
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      throw new ApiError(504, 'Speech transcription provider timed out.');
    }
    logger.error('[SpeechToText] Transcription request failed.');
    throw new ApiError(502, 'Speech transcription provider is unavailable.');
  } finally {
    await safeDeleteFile(filePath);
  }
};

const safeDeleteFile = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      logger.error('[SpeechToText] Could not remove temporary audio upload.');
    }
  }
};

export default { transcribeAudio };
