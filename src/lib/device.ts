import { cookies } from "next/headers";
import { NICKNAME_MAX } from "@/lib/limits";

// A "device" is a random id in a cookie. It is not a login: it only gives us
// "one vote per question" and per-device rate limits. It is never shown.
const DEVICE_COOKIE = "adc_device";
const NICKNAME_COOKIE = "adc_nick";
const THIRTY_DAYS = 60 * 60 * 24 * 30;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const secure = process.env.NODE_ENV === "production";

export async function getDeviceId(): Promise<string | null> {
  const value = (await cookies()).get(DEVICE_COOKIE)?.value;
  return value && UUID.test(value) ? value : null;
}

/** Only call from a Server Action or Route Handler: it may set a cookie. */
export async function ensureDeviceId(): Promise<string> {
  const existing = await getDeviceId();
  if (existing) return existing;
  const id = crypto.randomUUID();
  (await cookies()).set(DEVICE_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: THIRTY_DAYS,
  });
  return id;
}

export async function getNickname(): Promise<string> {
  return ((await cookies()).get(NICKNAME_COOKIE)?.value ?? "").slice(0, NICKNAME_MAX);
}

/** Remember the nickname so the form is pre-filled next time. Not sensitive. */
export async function rememberNickname(nickname: string): Promise<void> {
  (await cookies()).set(NICKNAME_COOKIE, nickname, {
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: THIRTY_DAYS,
  });
}
