import { defineConfig } from '@playwright/test';

const port = 4180;
const host = `http://127.0.0.1:${port}`;
const channel = process.env.WAN_BROWSER_CHANNEL;
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 3,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL: host,
    browserName: 'chromium',
    ...(channel ? { channel } : {}),
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `node scripts/serve.mjs ${port}`,
    url: `${host}/Wan/`,
    reuseExistingServer: false,
  },
});
