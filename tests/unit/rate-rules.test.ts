import { describe, expect, it } from "vitest";
import { LIMITS, isAllowed } from "@/lib/rate-rules";

describe("isAllowed", () => {
  it("allows events until the maximum is reached", () => {
    expect(isAllowed(0, 3)).toBe(true);
    expect(isAllowed(2, 3)).toBe(true);
    expect(isAllowed(3, 3)).toBe(false);
    expect(isAllowed(10, 3)).toBe(false);
  });
});

describe("LIMITS", () => {
  it("are all positive", () => {
    for (const limit of Object.values(LIMITS)) {
      expect(limit.max).toBeGreaterThan(0);
      expect(limit.windowSeconds).toBeGreaterThan(0);
    }
  });

  it("give the shared limit more room than one device, so one device cannot use it all", () => {
    expect(LIMITS.questionAll.max).toBeGreaterThan(LIMITS.question.max);
    expect(LIMITS.surveyAll.max).toBeGreaterThan(LIMITS.survey.max);
    expect(LIMITS.loginAll.max).toBeGreaterThan(LIMITS.login.max);
  });

  it("use a different key name for each limit", () => {
    const names = Object.values(LIMITS).map((limit) => limit.name);
    expect(new Set(names).size).toBe(names.length);
  });
});
