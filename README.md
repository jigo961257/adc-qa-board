# ADC Q&A Board

A live Q&A board and a 1-minute audience survey for a meetup talk. It is built step by step with AI tools, with one git tag per stage (`git tag` lists them).

## Run it locally

1. `nvm use` (Node 22).
2. `cp .env.example .env` and set `DATABASE_URL` to a local Postgres database.
3. `npm install` (this also generates the Prisma client).
4. `npm run db:migrate`, then `npm run db:seed`.
5. `npm run dev` and open http://localhost:3000.

## Stage: s4-survey

- `/` the board: post a question with a nickname, upvote the ones you want answered first.
- `/survey` a 1-minute survey: role and tools used, with optional name and email (email is kept only with the opt-in tick).
- `/results` live totals of who is in the room and which tools people have used. Aggregates only, never names.

Rehearse with fake answers: `npm run db:seed-survey` (it refuses to run on a database that is not on your machine).
