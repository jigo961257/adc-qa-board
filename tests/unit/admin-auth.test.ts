import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  adminConfigured,
  createSessionValue,
  isValidSession,
  passwordMatches,
} from "@/lib/admin-auth";

const SECRET = "s".repeat(40);
const EIGHT_HOURS_MS = 8 * 60 * 60 * 1000;

beforeEach(() => {
  process.env.SESSION_SECRET = SECRET;
  process.env.ADMIN_PASSWORD = "correct horse battery";
});

afterEach(() => {
  delete process.env.SESSION_SECRET;
  delete process.env.ADMIN_PASSWORD;
});

describe("host session", () => {
  it("accepts a session it created", () => {
    const value = createSessionValue(1_000)!;
    expect(isValidSession(value, 1_000)).toBe(true);
    expect(isValidSession(value, 1_000 + EIGHT_HOURS_MS - 1)).toBe(true);
  });

  it("expires after eight hours", () => {
    const value = createSessionValue(1_000)!;
    expect(isValidSession(value, 1_000 + EIGHT_HOURS_MS + 1)).toBe(false);
  });

  it("rejects a session whose expiry was edited", () => {
    const [expires, mac] = createSessionValue(1_000)!.split(".");
    expect(isValidSession(`${Number(expires) + 60_000}.${mac}`, 1_000)).toBe(false);
  });

  it("rejects a session signed with another secret", () => {
    const value = createSessionValue(1_000)!;
    process.env.SESSION_SECRET = "t".repeat(40);
    expect(isValidSession(value, 1_000)).toBe(false);
  });

  it("rejects missing or broken values", () => {
    for (const value of [undefined, "", "abc", "12.", ".abc", "x.y", "123.not-a-mac"]) {
      expect(isValidSession(value, 1_000)).toBe(false);
    }
  });

  it("is switched off, not open, when a secret is missing or too short", () => {
    process.env.SESSION_SECRET = "too short";
    expect(adminConfigured()).toBe(false);
    expect(createSessionValue(1_000)).toBeNull();
    expect(isValidSession("123.abc", 1_000)).toBe(false);

    process.env.SESSION_SECRET = SECRET;
    delete process.env.ADMIN_PASSWORD;
    expect(adminConfigured()).toBe(false);
    expect(passwordMatches("")).toBe(false);
  });
});

describe("passwordMatches", () => {
  it("accepts only the exact password", () => {
    expect(passwordMatches("correct horse battery")).toBe(true);
    expect(passwordMatches("correct horse batter")).toBe(false);
    expect(passwordMatches("CORRECT HORSE BATTERY")).toBe(false);
    expect(passwordMatches("")).toBe(false);
  });
});
