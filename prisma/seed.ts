import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// Sample questions for local development and for the stage demo.
const samples = [
  { nickname: "Night Owl", text: "Which free model is good enough for real coding work?" },
  { nickname: "Student-7", text: "I am in 5th semester. Should I learn backend or frontend first?" },
  { nickname: "Meera", text: "How do you stop the AI from rewriting a whole file for a small change?" },
  { nickname: "DevOpsDan", text: "Is it safe to paste client code into a free AI tool?" },
  { nickname: "Curious Cat", text: "How do you test code that the AI wrote?" },
  { nickname: "Freelance-K", text: "What is the cheapest way to host a small app with a database?" },
];

async function main() {
  await db.question.deleteMany();
  const now = Date.now();
  await db.question.createMany({
    data: samples.map((s, i) => ({
      ...s,
      deviceId: "seed",
      createdAt: new Date(now - (samples.length - i) * 3 * 60_000),
    })),
  });
  console.log(`Seeded ${samples.length} questions.`);
}

main().finally(() => db.$disconnect());
