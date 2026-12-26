# Break it on purpose

A test only counts if it can fail. Try these two breaks, run the browser tests, then undo with `git checkout -- <file>`.

1. In `src/lib/queries.ts`, change `{ votes: { _count: "desc" } }` to `"asc"`.
   The test "puts the most-voted question first" fails.
2. In `src/actions/votes.ts`, remove `, skipDuplicates: true`.
   The test "counts one vote per device per question, even from a stale tab" fails, because the database refuses the second vote.

Run one test, with the browser visible:

```
npx playwright test -g "most-voted" --headed
```
