import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ROLE_KEYS, TOOL_GROUPS, TOOL_IDS } from "@/lib/tools";

describe("tool catalogue", () => {
  const ids = TOOL_GROUPS.flatMap((group) => group.tools.map((tool) => tool.id));

  it("has no empty group", () => {
    expect(TOOL_GROUPS.every((group) => group.tools.length > 0)).toBe(true);
  });

  it("uses each id once, because ids are stored in the database", () => {
    expect(new Set(ids).size).toBe(ids.length);
    expect(TOOL_IDS.size).toBe(ids.length);
  });

  it("uses kebab-case ids", () => {
    expect(ids.every((id) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))).toBe(true);
  });
});

describe("roles", () => {
  it("match the Role enum in the Prisma schema", () => {
    const schema = readFileSync("prisma/schema.prisma", "utf8");
    const body = /enum Role \{([^}]*)\}/.exec(schema)?.[1] ?? "";
    const values = body.split(/\s+/).filter(Boolean);
    expect([...ROLE_KEYS].sort()).toEqual([...values].sort());
  });
});
