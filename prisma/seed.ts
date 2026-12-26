import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// Sample questions for local development and for the stage demo.
const samples = [
  { nickname: "Night Owl", votes: 9, text: "Which free model is good enough for real coding work?" },
  { nickname: "Student-7", votes: 6, text: "I am in 5th semester. Should I learn backend or frontend first?" },
  { nickname: "Meera", votes: 4, text: "How do you stop the AI from rewriting a whole file for a small change?" },
  { nickname: "DevOpsDan", votes: 3, text: "Is it safe to paste client code into a free AI tool?" },
  { nickname: "Curious Cat", votes: 2, text: "How do you test code that the AI wrote?" },
  { nickname: "Freelance-K", votes: 0, text: "What is the cheapest way to host a small app with a database?" },
];

async function main() {
  await db.question.deleteMany(); // votes are deleted with their question
  const now = Date.now();
  for (const [i, sample] of samples.entries()) {
    await db.question.create({
      data: {
        nickname: sample.nickname,
        text: sample.text,
        deviceId: "seed",
        createdAt: new Date(now - (samples.length - i) * 3 * 60_000),
        votes: {
          create: Array.from({ length: sample.votes }, (_, k) => ({ deviceId: `seed-${i}-${k}` })),
        },
      },
    });
  }
  console.log(`Seeded ${samples.length} questions with votes.`);
}

main().finally(() => db.$disconnect());
