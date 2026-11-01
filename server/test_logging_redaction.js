import assert from 'node:assert/strict';
import logger from './utils/logger.js';

let capturedLog;
const originalLog = console.log;
const originalInfo = console.info;
const originalWarn = console.warn;

try {
  console.info = line => { capturedLog = line; };
  logger.info('auth_event', {
    requestId: 'e9cd54f8-896b-4f1f-8adf-a0a4f2f33ea1',
    authorization: 'Bearer fake-access-token',
    cookie: 'refresh=fake-refresh-cookie',
    password: 'fake-password',
    apiKey: 'AIzaSyFakeApiKeyValue0123456789',
    email: 'candidate@example.test',
    candidateAnswer: 'This answer must not appear in logs.',
    userId: 'private-user-id'
  });
  const structuredLog = JSON.parse(capturedLog);
  const serializedLog = JSON.stringify(structuredLog);
  for (const secret of [
    'fake-access-token',
    'fake-refresh-cookie',
    'fake-password',
    'AIzaSyFakeApiKeyValue0123456789',
    'candidate@example.test',
    'This answer must not appear in logs.',
    'private-user-id'
  ]) {
    assert.ok(!serializedLog.includes(secret));
  }
  assert.equal(structuredLog.context.candidateAnswer, '[REDACTED]');
  assert.equal(structuredLog.context.requestId, 'e9cd54f8-896b-4f1f-8adf-a0a4f2f33ea1');

  console.warn = line => { capturedLog = line; };
  logger.warn('Authorization: Bearer fake-header-token email=candidate@example.test phone=+1 202 555 0199');
  assert.ok(!capturedLog.includes('fake-header-token'));
  assert.ok(!capturedLog.includes('candidate@example.test'));
  assert.ok(!capturedLog.includes('+1 202 555 0199'));
  console.info = originalInfo;
  console.warn = originalWarn;
  console.log('PASS: Structured logs redact secrets, credentials, candidate answers, and email addresses.');
} finally {
  console.log = originalLog;
  console.info = originalInfo;
  console.warn = originalWarn;
}