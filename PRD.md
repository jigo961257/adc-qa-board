# PRD: ADC Q&A Board

## Problem
In a two-hour talk, questions get lost and the speaker does not know who is in the room. A show of hands does not scale to 90 people, and a shared document gets messy.

## Users
- **Attendee** (student, freelancer or working developer) on a phone, using mobile data or venue wifi. Wants to ask without standing up or signing up.
- **Host** (the speaker) on a laptop and projector. Wants the best questions first, and wants to know the room's experience with tools before choosing how deep to go.

## Goals
1. An attendee posts a question in under 20 seconds, with no account.
2. The most-voted questions are always on top and update by themselves.
3. The host sees, in one minute, who is in the room and which tools they have used.
4. The app handles 100 people at the same time on a free hosting plan.

## Must have
- Post a question (up to 200 characters) with a nickname (up to 20 characters).
- Upvote a question, once per device.
- List sorted by votes, then newest. Refreshes by itself every few seconds.
- Host login to hide, mark answered or delete questions.
- Projector view with large text.
- 1-minute survey: role (student, freelancer, employee, other), optional organisation and work, tools used (grouped checklist), optional name, optional email with an opt-in to be contacted.
- Live results page: number of responses, role split, tools by group, with percentages. Totals only, never names.

## Will not have (this time)
- Accounts or sign-in for attendees.
- Replies or comment threads.
- Sending email (the host exports the opted-in emails by hand).
- More than one event (one event, one database).

## Main flows
1. Attendee: scan the QR code, land on the board, take the survey, post a question, upvote others.
2. Host while speaking: open `/admin`, log in, hide spam, mark questions answered.
3. Host before each topic: open `/results`, read the room, decide what to skim and what to explain.

## Data
Question, Vote, SurveyResponse. See `docs/data-model.md`. The device id is a random cookie and is never shown.

## Risks and rules
- **Spam and abuse:** rate limit per device, the host can hide, nicknames only.
- **Personal data:** collect only what is needed. Name and email are optional, and email is kept only if the person ticks the opt-in. The results page shows totals and percentages. The host can delete all survey data, and everything is deleted after the event.
- **Venue wifi:** attendees can use mobile data. The host has a hotspot and a local copy of the app.
- **Secrets:** the admin password and the session secret live only in environment variables.

## Done when
Tests pass in CI and the app is live on its own domain.
