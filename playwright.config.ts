import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e/tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  outputDir: 'test-results/playwright',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'node server/index.js',
      port: 4000,
      reuseExistingServer: !process.env.CI,
      env: {
        PORT: '4000',
        CORS_ORIGIN: 'http://localhost:5173',
        JOB_BROADCAST_MIN_MS: '3000',
        JOB_BROADCAST_MAX_MS: '4000',
      },
    },
    {
      command: 'npm run dev:client -- --port 5173',
      port: 5173,
      reuseExistingServer: !process.env.CI,
      env: {
        VITE_API_URL: 'http://localhost:4000',
        VITE_WS_URL: 'ws://localhost:4000/ws/jobs',
      },
    },
  ],
});
