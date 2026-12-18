import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4174';
export default defineConfig({
  testDir: './tests',
  use: { channel: process.env.PW_CHANNEL, baseURL, reducedMotion: 'reduce' },
  webServer: {
    command: 'npm run preview -- --strictPort',
    url: baseURL, reuseExistingServer: true,
  },
});

