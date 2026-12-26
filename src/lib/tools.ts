// The survey catalogue. Ids are stored in the database, so never rename an id.
export type Tool = { id: string; label: string };
export type ToolGroup = { id: string; label: string; tools: Tool[] };

export const TOOL_GROUPS: ToolGroup[] = [
  {
    id: "ai",
    label: "AI coding tools",
    tools: [
      { id: "claude-code", label: "Claude Code" },
      { id: "cursor", label: "Cursor (now Grok Build)" },
      { id: "copilot", label: "GitHub Copilot" },
      { id: "codex", label: "OpenAI Codex" },
      { id: "gemini-cli", label: "Gemini CLI" },
      { id: "opencode", label: "OpenCode" },
      { id: "chat", label: "Chat assistants (ChatGPT, Gemini, Claude)" },
      { id: "local-models", label: "Local models (Ollama)" },
    ],
  },
  {
    id: "plugins",
    label: "Plugins, skills and MCP",
    tools: [
      { id: "mcp", label: "MCP servers" },
      { id: "skills", label: "Agent skills or plugins" },
      { id: "superpowers", label: "Superpowers" },
      { id: "context7", label: "Context7" },
      { id: "graphify", label: "Graphify" },
    ],
  },
  {
    id: "testing",
    label: "Testing, scripts and automation",
    tools: [
      { id: "playwright", label: "Playwright" },
      { id: "jest-vitest", label: "Jest or Vitest" },
      { id: "github-actions", label: "GitHub Actions" },
      { id: "docker", label: "Docker" },
      { id: "scripts", label: "Shell or Python scripts" },
    ],
  },
  {
    id: "design",
    label: "Design tools",
    tools: [
      { id: "figma", label: "Figma" },
      { id: "v0", label: "v0 by Vercel" },
      { id: "lovable", label: "Lovable" },
      { id: "canva", label: "Canva" },
      { id: "framer", label: "Framer" },
    ],
  },
  {
    id: "demo",
    label: "Used in today's demo",
    tools: [
      { id: "nextjs", label: "Next.js" },
      { id: "prisma", label: "Prisma" },
      { id: "postgres", label: "PostgreSQL" },
      { id: "vercel", label: "Vercel" },
      { id: "github", label: "GitHub" },
    ],
  },
];

export const TOOL_IDS: ReadonlySet<string> = new Set(
  TOOL_GROUPS.flatMap((group) => group.tools.map((tool) => tool.id)),
);

// Keys match the Role enum in prisma/schema.prisma.
export const ROLES = [
  { key: "STUDENT", label: "Student" },
  { key: "FREELANCER", label: "Freelancer" },
  { key: "EMPLOYEE", label: "Working at a company" },
  { key: "OTHER", label: "Other" },
] as const;

export type RoleKey = (typeof ROLES)[number]["key"];
export const ROLE_KEYS = ROLES.map((role) => role.key) as [RoleKey, ...RoleKey[]];
