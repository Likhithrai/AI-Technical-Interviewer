import { defineConfig } from '@playwright/test';

const apiPort = process.env.E2E_API_PORT || '5001';
const clientPort = process.env.E2E_CLIENT_PORT || '5174';
const apiBaseUrl = `http://127.0.0.1:${apiPort}`;

export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${clientPort}`,
    browserName: 'chromium',
    headless: true
  },
  webServer: [
    {
      command: 'node server/scripts/start-e2e-server.js',
      url: `${apiBaseUrl}/health`,
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        E2E_API_PORT: apiPort,
        E2E_TEST_MONGO_URI: process.env.E2E_TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/ai_interviewer_e2e'
      }
    },
    {
      command: `npm run dev -- --host 127.0.0.1 --port ${clientPort}`,
      url: `http://127.0.0.1:${clientPort}`,
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        VITE_API_BASE_URL: `${apiBaseUrl}/api/v1`
      }
    }
  ]
});