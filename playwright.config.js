// Browser tests. Chromium only: the app targets Chrome on Android (Samsung S26).
// Real speech recognition crashes headless Chromium, so every test swaps in a fake (tests/e2e/fake-speech.js).
const { defineConfig, devices } = require('@playwright/test');

const PORT = 8765;
module.exports = defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}/`,
    ...devices['Pixel 7'],          // a phone-sized Chrome, like the S26
    locale: 'en-AU',
    timezoneId: 'Australia/Brisbane',
    trace: 'off'
  },
  projects: [{ name: 'chromium-phone' }],
  webServer: {
    command: `node tests/serve.js ${PORT}`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 15000
  }
});
