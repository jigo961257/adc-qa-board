"use server";

import { refresh } from "next/cache";
import { db } from "@/lib/db";
import { ensureDeviceId } from "@/lib/device";
import { LIMITS, hit } from "@/lib/rate-limit";

/** One upvote per device per question. A second call changes nothing. */
export async function upvote(questionId: string): Promise<void> {
  if (typeof questionId !== "string" || questionId.length === 0 || questionId.length > 64) return;

  const deviceId = await ensureDeviceId();
  if (!(await hit(LIMITS.vote, deviceId))) return;

  const question = await db.question.findFirst({
    where: { id: questionId, hidden: false },
    select: { id: true },
  });
  if (!question) return;

  // The unique (questionId, deviceId) pair makes a repeat vote a no-op.
  await db.vote.createMany({ data: [{ questionId, deviceId }], skipDuplicates: true });
  refresh();
}
