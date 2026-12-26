"use server";

import { refresh } from "next/cache";
import { db } from "@/lib/db";
import { ensureDeviceId } from "@/lib/device";
import { LIMITS, hitBoth } from "@/lib/rate-limit";
import { TOOL_IDS } from "@/lib/tools";
import { surveySchema } from "@/lib/validation";

export type SurveyState = {
  ok: boolean;
  errors?: { role?: string; organisation?: string; work?: string; name?: string; email?: string };
  message?: string;
};

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

export async function submitSurvey(_prev: SurveyState, formData: FormData): Promise<SurveyState> {
  const parsed = surveySchema.safeParse({
    role: formData.get("role"),
    organisation: text(formData, "organisation"),
    work: text(formData, "work"),
    name: text(formData, "name"),
    emailOptIn: formData.get("emailOptIn") === "on",
    email: text(formData, "email"),
    tools: formData.getAll("tools").map(String),
  });

  if (!parsed.success) {
    const errors: NonNullable<SurveyState["errors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (
        field === "role" ||
        field === "organisation" ||
        field === "work" ||
        field === "name" ||
        field === "email"
      ) {
        errors[field] ??= issue.message;
      }
    }
    return { ok: false, errors };
  }

  const { role, organisation, work, name, emailOptIn, email, tools } = parsed.data;
  const deviceId = await ensureDeviceId();
  if (!(await hitBoth(LIMITS.survey, LIMITS.surveyAll, deviceId))) {
    return { ok: false, message: "Too many tries. Wait a minute and send again." };
  }

  const data = {
    role,
    organisation: organisation || null,
    work: work || null,
    name: name || null,
    emailOptIn,
    // Keep the email only when the person ticked the opt-in.
    email: emailOptIn ? email : null,
    // Ignore ids we do not know, and repeated ids.
    tools: [...new Set(tools)].filter((id) => TOOL_IDS.has(id)),
  };

  await db.surveyResponse.upsert({
    where: { deviceId },
    create: { deviceId, ...data },
    update: data,
  });
  refresh();
  return { ok: true };
}
