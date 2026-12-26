# ADC Q&A Board

A live Q&A board and a 1-minute audience survey for a meetup talk. It is built step by step with AI tools, with one git tag per stage (`git tag` lists them).

## Run it locally

1. `nvm use` (Node 22).
2. `cp .env.example .env` and set `DATABASE_URL` to a local Postgres database.
3. `npm install` (this also generates the Prisma client).
4. `npm run db:migrate`, then `npm run db:seed`.
5. `npm run dev` and open http://localhost:3000.

## Stage: s3-upvotes

Post a question with a nickname, and upvote the ones you want answered first (one vote per device per question). Next stage: the audience survey (`s4-survey`).
