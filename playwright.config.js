import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://localhost:3000',
    viewport: { width: 1280, height: 720 },
  },
  webServer: {
    command: 'cd flux-matrix && npm run dev -- --port 3000',
    port: 3000,
    reuseExistingServer: !process.env.CI,
  },
});
