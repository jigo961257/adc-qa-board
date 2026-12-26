import { describe, expect, it } from "vitest";
import {
  DEPTH_HIGH,
  DEPTH_LOW,
  computeStats,
  depthFor,
  percentOf,
  type ResponseRow,
} from "@/lib/stats";

const rows: ResponseRow[] = [
  { role: "STUDENT", tools: ["chat", "playwright"] },
  { role: "STUDENT", tools: ["chat"] },
  { role: "EMPLOYEE", tools: ["chat", "docker", "docker"] }, // docker is listed twice
];

describe("computeStats", () => {
  const stats = computeStats(rows);

  it("counts people and roles", () => {
    expect(stats.total).toBe(3);
    expect(stats.roles.find((r) => r.key === "STUDENT")).toMatchObject({ count: 2, percent: 67 });
    expect(stats.roles.find((r) => r.key === "EMPLOYEE")).toMatchObject({ count: 1, percent: 33 });
  });

  it("always lists every role, in a fixed order, even with zero people", () => {
    expect(stats.roles.map((r) => r.key)).toEqual(["STUDENT", "FREELANCER", "EMPLOYEE", "OTHER"]);
    expect(stats.roles.find((r) => r.key === "OTHER")).toMatchObject({ count: 0, percent: 0 });
  });

  it("counts a person once per tool", () => {
    const tools = stats.groups.flatMap((g) => g.tools);
    expect(tools.find((t) => t.id === "chat")).toMatchObject({ count: 3, percent: 100 });
    expect(tools.find((t) => t.id === "docker")).toMatchObject({ count: 1, percent: 33 });
  });

  it("sorts tools by count, and keeps catalogue order for ties", () => {
    const ai = stats.groups.find((g) => g.id === "ai")!;
    expect(ai.tools[0].id).toBe("chat");
    expect(ai.tools[1].id).toBe("claude-code"); // first of the zero-count tools in the catalogue
  });

  it("ignores tool ids that are not in the catalogue", () => {
    const odd = computeStats([{ role: "OTHER", tools: ["not-a-tool"] }]);
    expect(odd.total).toBe(1);
    expect(odd.groups.flatMap((g) => g.tools).every((t) => t.count === 0)).toBe(true);
  });

  it("handles an empty room without NaN", () => {
    const empty = computeStats([]);
    expect(empty.total).toBe(0);
    expect(empty.roles.every((r) => r.percent === 0)).toBe(true);
    expect(empty.groups.flatMap((g) => g.tools).every((t) => t.percent === 0)).toBe(true);
  });
});

describe("percentOf", () => {
  it("rounds to a whole number and never divides by zero", () => {
    expect(percentOf(1, 3)).toBe(33);
    expect(percentOf(2, 3)).toBe(67);
    expect(percentOf(0, 0)).toBe(0);
  });
});

describe("depthFor", () => {
  it("explains below the low line, skims above the high line, demos in between", () => {
    expect(DEPTH_LOW).toBe(30);
    expect(DEPTH_HIGH).toBe(60);
    expect(depthFor(29)).toBe("explain");
    expect(depthFor(30)).toBe("demo");
    expect(depthFor(60)).toBe("demo");
    expect(depthFor(61)).toBe("skim");
  });
});
