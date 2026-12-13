# 51.5 Agent-run triage of a red CI run, from traces

- **Type:** demo
- **Code:** `playwright.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

NOT DONE. The lecture needs a red CI run of the suite against Orderly's buggy build (`?build=buggy`) with "some
real defects, one stale test", and the agent triaging it from the report and traces. Orderly has no buggy build
yet: nothing in `app/server/src` or `app/web/src` handles `build=buggy` (checked 2026-12-12; `app/SPEC.md` lists
it under "Later slices"). Without it there are no planted defects, so any triage note written now would be staged.
`playwright.config.ts` is named only because the lecture will run with its `trace` setting; no lesson code exists.

## Commands on camera

None yet. No run was made.

## Deliberate failure

None.

## VERIFY

- Resolved: the buggy build does not exist in the app on 2026-12-12.
- Open: build the buggy build first; then write the suite run, push it to GitHub Actions, download the traces,
  check `npx playwright trace` subcommands on the installed version, and record the agent session and its note.
  Lesson 48.4 already shows `npx playwright trace` on a stale-test failure and can be reused for the tool part.
