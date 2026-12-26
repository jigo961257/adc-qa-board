import { db } from "@/lib/db";
import { computeStats, type Stats } from "@/lib/stats";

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

/** Aggregates only. This is the only survey data the public results page can see. */
export async function getStats(): Promise<Stats> {
  const rows = await db.surveyResponse.findMany({ select: { role: true, tools: true } });
  return computeStats(rows);
}

export type AdminQuestion = {
  id: string;
  text: string;
  nickname: string;
  hidden: boolean;
  answered: boolean;
  createdAt: Date;
  votes: number;
};

/** Host view: every question, hidden ones last. */
export async function listAllQuestions(): Promise<AdminQuestion[]> {
  const rows = await db.question.findMany({
    orderBy: [{ hidden: "asc" }, { votes: { _count: "desc" } }, { createdAt: "desc" }],
    select: {
      id: true,
      text: true,
      nickname: true,
      hidden: true,
      answered: true,
      createdAt: true,
      _count: { select: { votes: true } },
    },
    take: 500,
  });
  return rows.map(({ _count, ...question }) => ({ ...question, votes: _count.votes }));
}

export async function getSurveyCounts() {
  const [total, optedIn] = await Promise.all([
    db.surveyResponse.count(),
    db.surveyResponse.count({ where: { emailOptIn: true } }),
  ]);
  return { total, optedIn };
}

/** This device's own earlier answers, so the form can be pre-filled. */
export async function getMySurvey(deviceId: string | null) {
  if (!deviceId) return null;
  return db.surveyResponse.findUnique({
    where: { deviceId },
    select: {
      role: true,
      organisation: true,
      work: true,
      name: true,
      email: true,
      emailOptIn: true,
      tools: true,
    },
  });
}
