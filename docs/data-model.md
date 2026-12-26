# Data model (draft)

Three tables, short names on purpose.

```
Question        id, text (200), nickname (20), deviceId, hidden, answered, createdAt
Vote            id, questionId -> Question, deviceId, createdAt     unique (questionId, deviceId)
SurveyResponse  id, deviceId (unique), role, organisation?, work?, name?, email?,
                emailOptIn, tools[], createdAt
```

Rules
- `deviceId` is a random id kept in a cookie. It gives "one vote per question" and the rate limits. It is never shown.
- Votes are counted from the `Vote` table, not stored as a number on `Question`, so the count cannot drift.
- Survey: one response per device. A second submit replaces the first.
- `email` is stored only when `emailOptIn` is true.
