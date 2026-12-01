import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 3100);
// Optional: point to an existing Chromium (e.g. PW_CHROMIUM_PATH=/usr/bin/chromium) instead of the downloaded one.
const executablePath = process.env.PW_CHROMIUM_PATH || undefined;

export default defineConfig({
  testDir: "./e2e",
  // Generous limits: on a slow machine a page with blur effects can take a while to settle (axe in particular).
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    // The app honors prefers-reduced-motion, so tests run without entrance animations: faster, and axe never measures a half-faded element.
    reducedMotion: "reduce",
    launchOptions: { executablePath },
  },
  projects: [
    { name: "desktop", testIgnore: /responsive\.spec\.ts/, use: { ...devices["Desktop Chrome"], launchOptions: { executablePath } } },
    { name: "mobile", testMatch: /responsive\.spec\.ts/, use: { ...devices["Pixel 7"], launchOptions: { executablePath } } },
  ],
  // Builds once, then serves the production build (the same one Lighthouse should test).
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/login`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});
