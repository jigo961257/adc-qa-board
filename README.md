# ADC Q&A Board

A live Q&A board and a 1-minute audience survey for a meetup talk. It is built step by step with AI tools, with one git tag per stage (`git tag` lists them).

## Run it locally

1. `nvm use` (Node 22).
2. `cp .env.example .env` and set `DATABASE_URL` to a local Postgres database.
3. `npm install` (this also generates the Prisma client).
4. `npm run db:migrate`, then `npm run db:seed`.
5. `npm run dev` and open http://localhost:3000.

## Stage: s5-tests

- `/` the board: post a question with a nickname, upvote the ones you want answered first.
- `/survey` a 1-minute survey: role and tools used, with optional name and email (email is kept only with the opt-in tick).
- `/results` live totals of who is in the room and which tools people have used. Aggregates only, never names.

Rehearse with fake answers: `npm run db:seed-survey` (it refuses to run on a database that is not on your machine).

## Tests

- `npm test` runs the unit tests (Vitest): the maths behind the results page, the input rules, the survey catalogue.
- `npm run e2e:install` once, then `npm run test:e2e` runs the browser tests (Playwright). They build the app, start it on port 3100 and use a separate database. Set `TEST_DATABASE_URL` in `.env`; its name must end in `_test` because the tests empty it before each run.
- `docs/break-it.md` has two deliberate breaks to show that the tests can fail.
