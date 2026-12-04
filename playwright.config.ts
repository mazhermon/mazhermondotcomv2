import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    // 3000 is taken by the Mazmatics app locally — use a dedicated port.
    baseURL: 'http://localhost:3010',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    // CI tests the production build (built in an earlier step); locally,
    // the dev server so tests pick up changes without a rebuild.
    command: process.env.CI ? 'yarn start -p 3010' : 'npm run dev -- -p 3010',
    url: 'http://localhost:3010',
    reuseExistingServer: !process.env.CI,
  },
})
