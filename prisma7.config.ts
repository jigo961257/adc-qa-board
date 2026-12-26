import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migrations use a direct (non-pooled) connection when the host provides one.
// The app itself always connects with DATABASE_URL (see src/lib/db.ts).
const url =
  process.env.DIRECT_URL ?? process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: { url },
});
