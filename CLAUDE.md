@AGENTS.md

# Rules for this repo

Stack: Next.js (App Router), TypeScript, Prisma, Postgres. Hosting: Vercel.
Run: `npm run dev` | `npm test` | `npm run lint` | `npm run typecheck` | `npm run build`

1. Ask before assuming. If a requirement is unclear, ask one question.
2. Plan first for anything over about 30 lines of change.
3. Smallest change that works. No new libraries without asking.
4. Touch only what the task needs.
5. Prove it: run the tests and the app before saying "done".
6. Never print or commit secrets. Read them from environment variables.
7. This is Next.js 16 with Cache Components, not the version you remember. Read `node_modules/next/dist/docs/` before writing Next.js code. Code that reads cookies or the database goes inside a `<Suspense>` boundary. Do not use `export const dynamic`.
8. Pin tool versions that must match the Node version. Prisma is pinned to 7.10.1 because the Prisma 8 CLI needs a newer Node than 20.

Project notes:
- Personal data stays minimal. Nicknames only on public pages. Name and email are optional in the survey and must never appear on a public page.
- Anything that changes data goes through a server action in `src/actions/` and is validated with zod.
