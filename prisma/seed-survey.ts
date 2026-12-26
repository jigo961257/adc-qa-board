import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

// FAKE survey answers for rehearsal and for screenshots.
// It refuses to touch any database that is not on this machine.
const url = process.env.DATABASE_URL ?? "";
if (!/@(localhost|127\.0\.0\.1)[:/]/.test(url) && !/\/\/(localhost|127\.0\.0\.1)[:/]/.test(url)) {
  console.error("Refusing to seed fake survey data: DATABASE_URL is not a local database.");
  process.exit(1);
}

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

// A tiny seeded random generator, so every run gives the same room.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}
const random = rng(2712);

const roles = [
  { role: "STUDENT", weight: 0.52 },
  { role: "EMPLOYEE", weight: 0.28 },
  { role: "FREELANCER", weight: 0.13 },
  { role: "OTHER", weight: 0.07 },
] as const;

// Chance that a person has used each tool (invented numbers for rehearsal).
const chance: Record<string, number> = {
  "claude-code": 0.24, cursor: 0.46, copilot: 0.56, codex: 0.12, "gemini-cli": 0.15, opencode: 0.06,
  chat: 0.92, "local-models": 0.14,
  mcp: 0.2, skills: 0.12, superpowers: 0.05, context7: 0.06, graphify: 0.03,
  playwright: 0.1, "jest-vitest": 0.3, "github-actions": 0.26, docker: 0.4, scripts: 0.55,
  figma: 0.45, v0: 0.2, lovable: 0.15, canva: 0.4, framer: 0.08,
  nextjs: 0.5, prisma: 0.2, postgres: 0.35, vercel: 0.42, github: 0.82,
};

function pickRole() {
  let roll = random();
  for (const { role, weight } of roles) {
    if ((roll -= weight) < 0) return role;
  }
  return "OTHER" as const;
}

async function main() {
  await db.surveyResponse.deleteMany({ where: { deviceId: { startsWith: "fake-" } } });
  const count = 64;
  for (let i = 0; i < count; i++) {
    await db.surveyResponse.create({
      data: {
        deviceId: `fake-${i}`,
        role: pickRole(),
        tools: Object.entries(chance)
          .filter(([, p]) => random() < p)
          .map(([id]) => id),
      },
    });
  }
  console.log(`Added ${count} fake survey responses (device ids start with "fake-").`);
}

main().finally(() => db.$disconnect());
