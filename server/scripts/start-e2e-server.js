import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.env.NODE_ENV === 'production') {
  throw new Error('The E2E server launcher cannot run in production.');
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverDirectory = path.resolve(__dirname, '..');
const mongoUri = process.env.E2E_TEST_MONGO_URI
  || 'mongodb://127.0.0.1:27017/ai_interviewer_e2e';
const databaseName = new URL(mongoUri).pathname.replace(/^\/+/, '').split('/')[0];

if (!/(?:_test|_e2e)$/i.test(databaseName)) {
  throw new Error('E2E_TEST_MONGO_URI must target a database ending in _test or _e2e.');
}

const port = process.env.E2E_API_PORT || '5001';
const server = spawn(process.execPath, ['server.js'], {
  cwd: serverDirectory,
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'test',
    E2E_TEST_MODE: '1',
    PORT: port,
    MONGO_URI: mongoUri,
    CORS_ORIGINS: process.env.E2E_CORS_ORIGINS || 'http://127.0.0.1:5174',
    ACCESS_TOKEN_SECRET: randomBytes(48).toString('base64url'),
    REFRESH_TOKEN_SECRET: randomBytes(48).toString('base64url')
  }
});

server.on('exit', (code, signal) => {
  process.exitCode = code ?? (signal ? 1 : 0);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.kill(signal));
}