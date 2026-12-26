import { ROLES, TOOL_GROUPS, type RoleKey } from "@/lib/tools";

// Pure functions: no database, no framework. Easy to test.

export type ResponseRow = { role: RoleKey; tools: string[] };
export type RoleStat = { key: RoleKey; label: string; count: number; percent: number };
export type ToolStat = { id: string; label: string; count: number; percent: number };
export type GroupStat = { id: string; label: string; tools: ToolStat[] };
export type Stats = { total: number; roles: RoleStat[]; groups: GroupStat[] };

/** Below this share of the room the speaker explains a tool; above DEPTH_HIGH, skims it. */
export const DEPTH_LOW = 30;
export const DEPTH_HIGH = 60;
export type Depth = "explain" | "demo" | "skim";

export function percentOf(count: number, total: number): number {
  return total === 0 ? 0 : Math.round((count / total) * 100);
}

export function depthFor(percent: number): Depth {
  if (percent < DEPTH_LOW) return "explain";
  if (percent > DEPTH_HIGH) return "skim";
  return "demo";
}

export function computeStats(rows: ResponseRow[]): Stats {
  const total = rows.length;
  const roleCounts = new Map<RoleKey, number>();
  const toolCounts = new Map<string, number>();

  for (const row of rows) {
    roleCounts.set(row.role, (roleCounts.get(row.role) ?? 0) + 1);
    // A person counts once per tool, even if the list has a duplicate.
    for (const id of new Set(row.tools)) toolCounts.set(id, (toolCounts.get(id) ?? 0) + 1);
  }

  const roles = ROLES.map(({ key, label }) => {
    const count = roleCounts.get(key) ?? 0;
    return { key, label, count, percent: percentOf(count, total) };
  });

  const groups = TOOL_GROUPS.map((group) => ({
    id: group.id,
    label: group.label,
    tools: group.tools
      .map((tool) => {
        const count = toolCounts.get(tool.id) ?? 0;
        return { id: tool.id, label: tool.label, count, percent: percentOf(count, total) };
      })
      .sort((a, b) => b.count - a.count), // stable: ties keep the catalogue order
  }));

  return { total, roles, groups };
}
