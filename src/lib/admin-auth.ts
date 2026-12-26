import { createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// The host logs in with one password from the environment. There are no user accounts.
// The session is a signed, expiring cookie, so nothing is stored in the database.
const COOKIE = "adc_admin";
const EIGHT_HOURS = 60 * 60 * 8;

function sessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

/** Admin is switched off unless both secrets are set. It fails closed. */
export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD) && sessionSecret() !== null;
}

/** Compare without leaking how many characters matched: hash both, compare the hashes. */
export function passwordMatches(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD ?? "";
  if (!expected) return false;
  const a = createHmac("sha256", "compare").update(input).digest();
  const b = createHmac("sha256", "compare").update(expected).digest();
  return timingSafeEqual(a, b);
}

export function createSessionValue(now = Date.now()): string | null {
  const secret = sessionSecret();
  if (!secret) return null;
  const expires = String(now + EIGHT_HOURS * 1000);
  return `${expires}.${sign(expires, secret)}`;
}

export function isValidSession(value: string | undefined, now = Date.now()): boolean {
  const secret = sessionSecret();
  if (!secret || !value) return false;
  const [expires, mac] = value.split(".");
  if (!expires || !mac || !/^\d+$/.test(expires) || Number(expires) < now) return false;
  const given = Buffer.from(mac);
  const wanted = Buffer.from(sign(expires, secret));
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

export async function setAdminCookie(): Promise<void> {
  const value = createSessionValue();
  if (!value) throw new Error("SESSION_SECRET must be set and at least 32 characters");
  (await cookies()).set(COOKIE, value, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: EIGHT_HOURS,
  });
}

export async function clearAdminCookie(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const value = (await cookies()).get(COOKIE)?.value;
  // The expiry check reads the clock. With Cache Components, say so first: `io()` keeps the
  // time read out of the prerendered shell and does nothing during a real request.
  await io();
  return isValidSession(value);
}

/** Call at the top of every host page and every host action. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}
