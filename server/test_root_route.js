import assert from 'node:assert/strict';

process.env.NODE_ENV = 'production';
process.env.CORS_ORIGINS = 'https://interviewer.example.test';

const { default: app } = await import('./app.js');
const server = app.listen(0);

try {
  await new Promise(resolve => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const rootResponse = await fetch(`${baseUrl}/`);
  assert.equal(rootResponse.status, 200);
  assert.deepEqual(await rootResponse.json(), {
    success: true,
    message: 'AI Technical Interviewer API is running',
    status: 'healthy'
  });
  assert.equal(rootResponse.headers.get('x-content-type-options'), 'nosniff');
  console.log('PASS: GET / returns the healthy API status JSON with HTTP 200.');

  const processHealthResponse = await fetch(`${baseUrl}/health`);
  assert.equal(processHealthResponse.status, 200);
  const processHealth = await processHealthResponse.json();
  assert.equal(processHealth.data.status, 'UP');
  assert.equal('environment' in processHealth.data, false);
  assert.equal('database' in processHealth.data, false);
  console.log('PASS: GET /health reports process liveness without environment or database details.');

  const readinessResponse = await fetch(`${baseUrl}/ready`);
  assert.equal(readinessResponse.status, 503);
  assert.equal((await readinessResponse.json()).data.status, 'NOT_READY');
  console.log('PASS: GET /ready reports database readiness without exposing connection details.');

  const healthResponse = await fetch(`${baseUrl}/api/v1/health`);
  assert.equal(healthResponse.status, 200);
  assert.equal((await healthResponse.json()).success, true);
  console.log('PASS: GET /api/v1/health remains mounted and responds successfully.');

  const allowedOriginResponse = await fetch(`${baseUrl}/api/v1/health`, {
    headers: { Origin: process.env.CORS_ORIGINS }
  });
  assert.equal(allowedOriginResponse.headers.get('access-control-allow-origin'), process.env.CORS_ORIGINS);
  const blockedOriginResponse = await fetch(`${baseUrl}/api/v1/health`, {
    headers: { Origin: 'https://unlisted.example.test' }
  });
  assert.equal(blockedOriginResponse.status, 403);
  console.log('PASS: CORS allows the configured origin and rejects unlisted origins.');

  const invalidLoginResponse = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });
  assert.equal(invalidLoginResponse.status, 400);
  assert.equal((await invalidLoginResponse.json()).message, 'Request validation failed.');
  console.log('PASS: Malformed authentication input is rejected before controller work.');

  const malformedJsonResponse = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{'
  });
  assert.equal(malformedJsonResponse.status, 400);
  assert.equal((await malformedJsonResponse.json()).message, 'Request validation failed.');
  console.log('PASS: Malformed JSON receives a consistent 400 response.');

  const protectedResponse = await fetch(`${baseUrl}/api/v1/interviews/stats`);
  assert.equal(protectedResponse.status, 401);
  console.log('PASS: Existing protected API routes remain mounted and require authentication.');

  const missingResponse = await fetch(`${baseUrl}/not-a-route`);
  assert.equal(missingResponse.status, 404);
  const missingBody = await missingResponse.json();
  assert.equal(missingBody.success, false);
  assert.equal(typeof missingBody.message, 'string');
  assert.equal('stack' in missingBody, false);
  console.log('PASS: Unknown routes remain 404 and production responses omit stack traces.');
} finally {
  await new Promise(resolve => server.close(resolve));
}
