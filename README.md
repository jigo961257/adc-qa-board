# ADC Q&A Board

A live Q&A board and a 1-minute audience survey for a meetup talk. It is built step by step with AI tools, and every stage has a git tag (`git tag` lists them).

Made for the talk *Beyond AI Coding: From Project Planning to Production* at the ADC Meetup in Ahmedabad (27 December 2026), by [Jeegar Goyani](https://jeegargoyani.forthtech.in). Open source on purpose: read it, copy it, change it.

| Tag | What was added |
|---|---|
| `s0-idea` | Three lines of idea |
| `s1-plan` | PRD, rules file, data model, architecture diagram |
| `s2-base` | Post and list questions (Next.js, Prisma, Postgres) |
| `s3-upvotes` | One upvote per device per question |
| `s4-survey` | Audience survey and live results |
| `s5-tests` | Unit tests and browser tests |
| `s6-ship` | Host panel, rate limits, security headers, health check, CI, deploy script |

## Pages

| Path | For | What |
|---|---|---|
| `/` | Everyone | Post a question, upvote |
| `/survey` | Everyone | 1-minute survey: role and tools used, optional name and email |
| `/results` | Everyone | Live totals: who is in the room, which tools they have used. Never names. |
| `/screen` | Projector | The top open questions in large type |
| `/admin` | Host | Hide, answer or delete questions. A plan for what to explain and what to skim. Export and delete data. |
| `/api/health` | Monitors | `{"ok":true,"db":true}`, or 503 |

## Run it locally

1. `nvm use` (Node 22).
2. `cp .env.example .env` and fill it in (see the table below).
3. `npm install` (this also generates the Prisma client).
4. `npm run db:migrate`, then `npm run db:seed`. For a rehearsal with a fake audience: `npm run db:seed-survey`.
5. `npm run dev` and open http://localhost:3000.

## Environment variables

| Name | Needed | What |
|---|---|---|
| `DATABASE_URL` | Yes | Postgres connection string. The app uses this one. |
| `DIRECT_URL` or `DATABASE_URL_UNPOOLED` | If your host has a pooler | Direct (non-pooled) connection. Migrations use it. |
| `ADMIN_PASSWORD` | For `/admin` | The host password. |
| `SESSION_SECRET` | For `/admin` | At least 32 random characters: `openssl rand -base64 48`. |
| `TEST_DATABASE_URL` | For browser tests | A database whose name ends in `_test`. It is emptied before each run. |

If `ADMIN_PASSWORD` or `SESSION_SECRET` is missing, the host panel stays switched off.

## Tests

- `npm test`: unit tests (Vitest). The maths behind the results page, the input rules, the survey catalogue, the rate-limit rule, the host session.
- `npm run e2e:install` once, then `npm run test:e2e`: browser tests (Playwright). They build the app, start it on port 3100 and use the test database.
- `docs/break-it.md`: two deliberate breaks, to show that the tests can fail.
- CI (`.github/workflows/ci.yml`) runs lint, types, unit tests and browser tests on every push.

## Deploy (Vercel and a hosted Postgres)

1. Push the repo to GitHub.
2. In Vercel, import the repo. `vercel.json` sets the framework and the function region (`sin1`, Singapore: the closest to Ahmedabad). `package.json` pins Node 22.
3. Add a Postgres database in the same region as the functions. With the Neon integration from the Vercel Marketplace:
   `npx vercel@latest integration add neon --name adc-qa-board-db --billing-plan free_v3 --meta region=sin1 --meta auth=false --no-env-pull`
   `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` are added for you. `--no-env-pull` keeps the cloud database address out of a local `.env.local`, which would override your local database. `auth=false` because this app has no user accounts.
4. Add `ADMIN_PASSWORD` and `SESSION_SECRET` as environment variables.
5. Deploy (the first deployment of a new Vercel project is treated as production). The `vercel-build` script (`scripts/vercel-build.mjs`) runs the migrations only for a production deploy, then builds.
6. Add your domain in Vercel, then add the DNS record Vercel shows you.
7. Open `/api/health`. It should say `{"ok":true,"db":true}`.

## Stage demos

To show a stage live, do not check out an old tag in your normal folder: your database already has the later migrations, and Prisma would offer to reset it. Use `scripts/demo-reset.sh s2-base`. It makes a clean copy of the app at that tag in `../adc-qa-board-demo`, with its own database (`adc_qa_board_demo`). Run it again to start the stage over.

## After the event

Open `/admin`, then "Delete everything". Then delete the Vercel project and the database.

## Notes on privacy and security

- Public pages show nicknames only. Name and email are optional in the survey, and an email is kept only if the person ticks the opt-in. The results page shows totals, never names.
- A "device" is a random cookie, not a login. It limits votes and posts, and it can be cleared, so the limits are a brake and not a lock.
- Rate limits are per device, plus a shared limit. They are not per IP address, because a whole room can share one address at a venue.
- Every host action checks the host session again on the server. Hiding a button is not security.
- Not done, on purpose: a strict Content-Security-Policy (it needs nonces), error tracking, backups beyond what the database host gives you.

## Licence

MIT. Use it, change it, share it. See `LICENSE`.
