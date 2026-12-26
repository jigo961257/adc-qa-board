import { defineConfig, devices } from "@playwright/test";
import { ADMIN_PASSWORD, PORT, SESSION_SECRET, testDatabaseUrl } from "./e2e/env";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.spec.ts",
  globalSetup: "./e2e/global-setup.ts",
  // One worker: the tests share one database.
  workers: 1,
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // A production build, like the real site. It never touches the dev database or the dev server.
    // Migrate first, so the app never meets an empty database while Playwright waits for it.
    command: `npx prisma migrate deploy && npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    env: {
      DATABASE_URL: testDatabaseUrl,
      ADMIN_PASSWORD,
      SESSION_SECRET,
    },
  },
});
