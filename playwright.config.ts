import { defineConfig, devices } from '@playwright/test'

// Point the suite at a deployed site instead of a local server, e.g.
//   E2E_BASE_URL=https://mazhermon.com yarn e2e e2e/smoke.spec.ts
const remote = process.env.E2E_BASE_URL

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Locally, cap parallel browsers: with more, WebKit can't keep up with the
  // face animation's frames and clicks time out waiting for "stable".
  workers: process.env.CI ? 1 : 3,
  reporter: 'html',
  use: {
    // 3000 is taken by the Mazmatics app locally — use a dedicated port.
    baseURL: remote ?? 'http://localhost:3010',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: remote
    ? undefined
    : {
        // CI tests the production build (built in an earlier step); locally,
        // the dev server so tests pick up changes without a rebuild.
        command: process.env.CI
          ? 'yarn start -p 3010'
          : 'npm run dev -- -p 3010',
        url: 'http://localhost:3010',
        reuseExistingServer: !process.env.CI,
      },
})
