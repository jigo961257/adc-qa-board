import { execSync } from "node:child_process";
import { testDatabaseUrl } from "./env";

/** Runs once before all browser tests: migrate the test database and empty it. */
export default async function globalSetup() {
  // Safety rail: only ever wipe a database whose name ends in _test.
  if (!/\/[^/?]*_test(\?|$)/.test(testDatabaseUrl)) {
    throw new Error("TEST_DATABASE_URL must point at a database whose name ends in _test");
  }

  const env = { ...process.env, DATABASE_URL: testDatabaseUrl };
  execSync("npx prisma migrate deploy", { stdio: "inherit", env });
  execSync("npx prisma db execute --stdin", {
    input: 'TRUNCATE "Vote", "Question", "SurveyResponse" RESTART IDENTITY CASCADE;',
    stdio: ["pipe", "inherit", "inherit"],
    env,
  });
}
