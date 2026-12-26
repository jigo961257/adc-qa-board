import { describe, expect, it } from "vitest";
import { formatTime } from "@/lib/format";

describe("formatTime", () => {
  // The event is in Ahmedabad (IST, UTC+5:30), whatever the server's time zone is.
  it("shows India time", () => {
    expect(formatTime(new Date("2026-12-27T04:30:00.000Z"))).toMatch(/^10:00\s?am$/i);
    expect(formatTime(new Date("2026-12-27T08:15:00.000Z"))).toMatch(/^1:45\s?pm$/i);
  });
});
