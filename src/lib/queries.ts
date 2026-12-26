import { db } from "@/lib/db";

export type QuestionView = {
  id: string;
  text: string;
  nickname: string;
  answered: boolean;
  createdAt: Date;
};

/** Visible questions, newest first. Capped so a flood cannot slow the page. */
export async function listQuestions(): Promise<QuestionView[]> {
  return db.question.findMany({
    where: { hidden: false },
    orderBy: { createdAt: "desc" },
    select: { id: true, text: true, nickname: true, answered: true, createdAt: true },
    take: 200,
  });
}
