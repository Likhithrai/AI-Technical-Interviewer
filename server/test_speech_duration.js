import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { transcribeAudio } from './services/speechToTextService.js';

const createWaveFile = (durationSeconds) => {
  const sampleRate = 8000;
  const dataSize = sampleRate * durationSeconds;
  const wav = Buffer.alloc(44 + dataSize);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + dataSize, 4);
  wav.write('WAVE', 8);
  wav.write('fmt ', 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(sampleRate, 28);
  wav.writeUInt16LE(1, 32);
  wav.writeUInt16LE(8, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(dataSize, 40);
  return wav;
};

const temporaryDirectory = await fs.mkdtemp(path.join(os.tmpdir(), 'speech-duration-test-'));
const audioPath = path.join(temporaryDirectory, 'long-recording.wav');
const previousApiKey = process.env.OPENAI_API_KEY;
process.env.OPENAI_API_KEY = 'test-key-not-a-credential';

try {
  await fs.writeFile(audioPath, createWaveFile(121));
  await assert.rejects(
    transcribeAudio(audioPath, 'audio/wav'),
    error => error.statusCode === 413 && /120-second limit/.test(error.message)
  );
  await assert.rejects(fs.access(audioPath));
  console.log('PASS: Audio exceeding 120 seconds is rejected and its temporary file is removed.');
} finally {
  if (previousApiKey === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = previousApiKey;
  await fs.rm(temporaryDirectory, { recursive: true, force: true });
}