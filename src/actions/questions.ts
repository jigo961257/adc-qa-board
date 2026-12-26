"use server";

import { refresh } from "next/cache";
import { db } from "@/lib/db";
import { ensureDeviceId, rememberNickname } from "@/lib/device";
import { LIMITS, hitBoth } from "@/lib/rate-limit";
import { questionSchema } from "@/lib/validation";

export type PostState = {
  ok: boolean;
  errors?: { text?: string; nickname?: string };
  message?: string;
};

export async function postQuestion(_prev: PostState, formData: FormData): Promise<PostState> {
  const parsed = questionSchema.safeParse({
    text: String(formData.get("text") ?? ""),
    nickname: String(formData.get("nickname") ?? ""),
  });

  if (!parsed.success) {
    const errors: NonNullable<PostState["errors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (field === "text" || field === "nickname") errors[field] ??= issue.message;
    }
    return { ok: false, errors };
  }

  const deviceId = await ensureDeviceId();
  if (!(await hitBoth(LIMITS.question, LIMITS.questionAll, deviceId))) {
    return {
      ok: false,
      message: "You are posting too fast. Wait a minute, then post your next question.",
    };
  }

  await db.question.create({ data: { ...parsed.data, deviceId } });
  await rememberNickname(parsed.data.nickname);
  refresh();
  return { ok: true };
}
