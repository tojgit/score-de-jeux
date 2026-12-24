const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'tests',
  timeout: 30000,
  use: {
    baseURL: 'http://127.0.0.1:8132',
    serviceWorkers: 'block',
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
    // Navigateur déjà installé sur la machine, sinon celui de Playwright
    launchOptions: { executablePath: process.env.CHROME_PATH || undefined },
  },
  webServer: {
    command: 'python3 -m http.server 8132 --bind 127.0.0.1',
    url: 'http://127.0.0.1:8132/index.html',
    reuseExistingServer: !process.env.CI,
  },
  projects: [{ name: 'chrome', use: { browserName: 'chromium' } }],
});
