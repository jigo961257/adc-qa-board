import { db } from "@/lib/db";

export type QuestionView = {
  id: string;
  text: string;
  nickname: string;
  answered: boolean;
  createdAt: Date;
  votes: number;
  /** True when this device has already voted for the question. */
  voted: boolean;
};

/** Visible questions: most votes first, then newest. Capped so a flood cannot slow the page. */
export async function listQuestions(deviceId: string | null): Promise<QuestionView[]> {
  const rows = await db.question.findMany({
    where: { hidden: false },
    orderBy: [{ votes: { _count: "desc" } }, { createdAt: "desc" }],
    select: {
      id: true,
      text: true,
      nickname: true,
      answered: true,
      createdAt: true,
      _count: { select: { votes: true } },
    },
    take: 200,
  });

  const mine = deviceId
    ? await db.vote.findMany({
        where: { deviceId, questionId: { in: rows.map((row) => row.id) } },
        select: { questionId: true },
      })
    : [];
  const votedIds = new Set(mine.map((vote) => vote.questionId));

  return rows.map(({ _count, ...question }) => ({
    ...question,
    votes: _count.votes,
    voted: votedIds.has(question.id),
  }));
}
