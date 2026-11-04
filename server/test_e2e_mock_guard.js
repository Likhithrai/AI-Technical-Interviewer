import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { isE2eTestMode } from './config/e2eTestMode.js';
import { transcribeAudio } from './services/speechToTextService.js';

const previousMode = process.env.NODE_ENV;
const previousFlag = process.env.E2E_TEST_MODE;
const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'e2e-mock-guard-'));
const audioPath = path.join(directory, 'audio.webm');

try {
  process.env.E2E_TEST_MODE = '1';
  process.env.NODE_ENV = 'production';
  assert.throws(() => isE2eTestMode(), /only when NODE_ENV=test/i);

  process.env.NODE_ENV = 'test';
  assert.equal(isE2eTestMode(), true);
  await fs.writeFile(audioPath, 'test-only audio placeholder');
  const transcription = await transcribeAudio(audioPath, 'audio/webm');
  assert.deepEqual(transcription, { transcript: 'E2E test transcription.', success: true });
  await assert.rejects(fs.access(audioPath));
  console.log('PASS: E2E provider mocks are test-only and the Whisper mock deletes its temporary file.');
} finally {
  if (previousMode === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = previousMode;
  if (previousFlag === undefined) delete process.env.E2E_TEST_MODE;
  else process.env.E2E_TEST_MODE = previousFlag;
  await fs.rm(directory, { recursive: true, force: true });
}