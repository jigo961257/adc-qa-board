"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import {
  adminConfigured,
  clearAdminCookie,
  passwordMatches,
  requireAdmin,
  setAdminCookie,
} from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { ensureDeviceId } from "@/lib/device";
import { LIMITS, hitBoth } from "@/lib/rate-limit";

export type LoginState = { ok: boolean; message?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!adminConfigured()) {
    return { ok: false, message: "The host panel is not set up on this server." };
  }
  const deviceId = await ensureDeviceId();
  if (!(await hitBoth(LIMITS.login, LIMITS.loginAll, deviceId))) {
    return { ok: false, message: "Too many tries. Wait a few minutes and try again." };
  }
  if (!passwordMatches(String(formData.get("password") ?? ""))) {
    return { ok: false, message: "That password is not right." };
  }
  await setAdminCookie();
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await clearAdminCookie();
  redirect("/admin/login");
}

// Every action below checks the host session itself. Hiding the buttons is not security.

export async function setHidden(questionId: string, hidden: boolean): Promise<void> {
  await requireAdmin();
  await db.question.update({ where: { id: questionId }, data: { hidden } });
  refresh();
}

export async function setAnswered(questionId: string, answered: boolean): Promise<void> {
  await requireAdmin();
  await db.question.update({ where: { id: questionId }, data: { answered } });
  refresh();
}

export async function deleteQuestion(questionId: string): Promise<void> {
  await requireAdmin();
  await db.question.delete({ where: { id: questionId } });
  refresh();
}

export async function deleteSurveyData(): Promise<void> {
  await requireAdmin();
  await db.surveyResponse.deleteMany();
  refresh();
}

/** For the end of the event: questions, votes, survey answers and rate-limit rows. */
export async function deleteEverything(): Promise<void> {
  await requireAdmin();
  await db.$transaction([
    db.vote.deleteMany(),
    db.question.deleteMany(),
    db.surveyResponse.deleteMany(),
    db.rateEvent.deleteMany(),
  ]);
  refresh();
}
