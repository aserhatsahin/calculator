import { defineConfig, devices } from '@playwright/test';

// End-to-end tests drive the real app: the Vite dev server in front of the
// real Go API, both started here on ports that leave the usual ones free.
// Set E2E_BASE_URL to test a running deployment instead, such as the
// Docker container.
const apiPort = 18090;
const uiPort = 15173;
const externalBaseUrl = process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: externalBaseUrl ?? `http://localhost:${uiPort}`,
    // The installed Google Chrome, so no browser download is needed.
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: externalBaseUrl
    ? undefined
    : [
        {
          command: 'go run ./cmd/server',
          cwd: '../backend',
          env: { PORT: String(apiPort), LOG_LEVEL: 'warn' },
          url: `http://localhost:${apiPort}/healthz`,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
        {
          // --bypass-lock lets this run next to a developer's own dev server.
          command: `npx vite --port ${uiPort} --strictPort --bypass-lock`,
          env: { API_PROXY_TARGET: `http://localhost:${apiPort}` },
          url: `http://localhost:${uiPort}`,
          reuseExistingServer: !process.env.CI,
        },
      ],
});
