// Shared by the Playwright config, the global setup and the tests.
import "dotenv/config"; // Playwright does not read .env by itself

export const PORT = 3100;

// Browser tests wipe their database before every run, so it must never be a real one.
// Locally this is set in .env. In CI the workflow sets it.
export const testDatabaseUrl =
  process.env.TEST_DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/adc_qa_board_test";

export const ADMIN_PASSWORD = "e2e-admin-password";
export const SESSION_SECRET = "e2e-session-secret-that-is-at-least-32-characters-long";
