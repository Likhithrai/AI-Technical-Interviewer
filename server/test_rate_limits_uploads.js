import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';

process.env.NODE_ENV = 'test';
process.env.AUTH_RATE_LIMIT_WINDOW_MS = '60000';
process.env.AUTH_RATE_LIMIT_MAX_REQUESTS = '2';
process.env.CORS_ORIGINS = 'http://localhost:5173';

const [{ default: apiApp }, { uploadSingleAudio }, { rateLimitKeyGenerator }, { default: errorHandler }] = await Promise.all([
  import('./app.js'),
  import('./middleware/audioUpload.js'),
  import('./middleware/rateLimiter.js'),
  import('./middleware/errorHandler.js')
]);

const apiServer = apiApp.listen(0);
await once(apiServer, 'listening');
const apiBaseUrl = `http://127.0.0.1:${apiServer.address().port}`;

try {
  const loginResponse = () => fetch(`${apiBaseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });
  assert.equal((await loginResponse()).status, 400);
  assert.equal((await loginResponse()).status, 400);
  const limitedLogin = await loginResponse();
  assert.equal(limitedLogin.status, 429);
  assert.equal((await limitedLogin.json()).message, 'Too many authentication attempts. Please try again in 15 minutes.');
  console.log('PASS: Auth rate limit returns 429 after the configured request count.');

  assert.equal(
    rateLimitKeyGenerator({ user: { _id: { toString: () => 'user-42' } }, ip: '192.0.2.1' }),
    'user:user-42'
  );
  assert.match(rateLimitKeyGenerator({ ip: '192.0.2.1' }), /^ip:/);
  console.log('PASS: Route limiter keys authenticated requests by user and anonymous requests by IP.');
} finally {
  await new Promise(resolve => apiServer.close(resolve));
}

const uploadApp = express();
uploadApp.post('/upload', uploadSingleAudio, (req, res) => {
  res.status(200).json({ accepted: Boolean(req.file) });
});
uploadApp.use(errorHandler);
const uploadServer = uploadApp.listen(0);
await once(uploadServer, 'listening');
const uploadUrl = `http://127.0.0.1:${uploadServer.address().port}/upload`;

try {
  const unsupportedType = new FormData();
  unsupportedType.append('audio', new Blob(['not audio'], { type: 'text/plain' }), 'note.txt');
  const unsupportedResponse = await fetch(uploadUrl, { method: 'POST', body: unsupportedType });
  assert.equal(unsupportedResponse.status, 400);
  assert.equal((await unsupportedResponse.json()).message, 'Unsupported audio MIME type.');

  const oversizedAudio = new FormData();
  oversizedAudio.append(
    'audio',
    new Blob([Buffer.alloc(10 * 1024 * 1024 + 1)], { type: 'audio/webm' }),
    'oversized.webm'
  );
  const oversizedResponse = await fetch(uploadUrl, { method: 'POST', body: oversizedAudio });
  assert.equal(oversizedResponse.status, 413);
  assert.equal((await oversizedResponse.json()).message, 'Audio upload exceeds the 10 MB size limit.');
  console.log('PASS: Unsupported audio types return 400 and oversized files return 413.');
} finally {
  await new Promise(resolve => uploadServer.close(resolve));
}