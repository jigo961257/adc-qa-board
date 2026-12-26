// Vercel runs this instead of `npm run build` (the "vercel-build" script in package.json).
// Only a production deploy may change the production database. Previews just build.
import { execSync } from "node:child_process";

function run(command) {
  console.log(`> ${command}`);
  execSync(command, { stdio: "inherit" });
}

if (process.env.VERCEL_ENV === "production") {
  run("npx prisma migrate deploy");
} else {
  console.log(`Skipping migrations (VERCEL_ENV=${process.env.VERCEL_ENV ?? "not set"}).`);
}

run("npx next build");
