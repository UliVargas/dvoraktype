import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
const databaseUrl = process.env.TEST_DATABASE_URL;

// No default on purpose: local port 5432 may belong to another project, and
// the server migrates whatever database it is given.
if (!databaseUrl) {
  throw new Error(
    "Set TEST_DATABASE_URL to a disposable Postgres to run the E2E tests (see README)",
  );
}

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "es-MX",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  // The production build, which is what visitors receive
  webServer: {
    command: "pnpm build && pnpm serve",
    url: `http://localhost:${PORT}/health`,
    timeout: 180_000,
    reuseExistingServer: false,
    env: {
      DATABASE_URL: databaseUrl,
      PORT: String(PORT),
      ORIGIN: `http://localhost:${PORT}`,
      // Each feedback test sends its own X-Forwarded-For, so they don't share a quota
      TRUSTED_PROXY_HOPS: "1",
    },
  },
});
