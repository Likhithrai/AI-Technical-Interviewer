import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE_URL = process.env.TEST_API_BASE_URL || 'http://localhost:5000/api/v1';

async function testModule7() {
  const registration = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Voice Tester',
      email: `voicetester_${Date.now()}@example.com`,
      password: 'password123'
    })
  });
  const accessToken = registration.headers.get('set-cookie')?.match(/accessToken=([^;,]+)/)?.[1];
  if (registration.status !== 201 || !accessToken) {
    throw new Error('Could not register the voice upload test user.');
  }

  const uploadDirectory = path.join(os.tmpdir(), 'ai_interviewer_audio');
  const filesBefore = new Set(
    fs.existsSync(uploadDirectory) ? fs.readdirSync(uploadDirectory) : []
  );
  const formData = new FormData();
  formData.append(
    'audio',
    new Blob([Buffer.from('test audio bytes')], { type: 'audio/webm' }),
    'recording.webm'
  );

  const response = await fetch(`${BASE_URL}/speech/transcribe`, {
    method: 'POST',
    headers: { Cookie: `accessToken=${accessToken}` },
    body: formData
  });
  const body = await response.json();

  if (response.status === 200) {
    if (!body.data?.transcript) throw new Error('Successful transcription returned no transcript.');
    console.log('PASS: Configured speech provider returned a transcript.');
  } else if (response.status === 503 && body.message?.includes('OPENAI_API_KEY')) {
    console.log('BLOCKED: Speech provider is unconfigured; endpoint reports this explicitly.');
  } else {
    throw new Error(`Unexpected transcription response (${response.status}): ${body.message}`);
  }

  const filesAfter = fs.existsSync(uploadDirectory) ? fs.readdirSync(uploadDirectory) : [];
  const leakedFiles = filesAfter.filter(file => !filesBefore.has(file));
  if (leakedFiles.length > 0) {
    throw new Error(`Server left ${leakedFiles.length} uploaded temporary audio file(s).`);
  }
  console.log('PASS: No newly uploaded audio files remained in the server temp directory.');
}

testModule7().catch(error => {
  console.error('Module 7 test failed:', error.message);
  process.exitCode = 1;
});
