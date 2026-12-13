# 29.5 Choosing the level for a check, with a real speed comparison

- **Type:** demo
- **Code:** `rules.ts`, `rules-ui.spec.ts`, `rules-api.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Ten customer rules are written once in `rules.ts` and checked twice. `rules-ui.spec.ts` signs in, fills the New
customer form, clicks Save and asserts the inline message; `rules-api.spec.ts` sends the same fields to
`POST /api/customers` and asserts the same message in the error body. Both files run in one command, and the
HTML report's Speedboard tab sorts the tests by duration. Every number spoken comes from the logged run below.

## Commands on camera

```sh
npx playwright test rules-ui.spec.ts rules-api.spec.ts
npx playwright show-report
```

Real result on 2026-12-12, `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `20 passed (1.5s)`, VERIFY PASS. Durations from that run (several workers in
parallel): API tests 43 to 91 ms each, UI tests 254 to 393 ms each. Read the numbers on camera only from the
recorded run's Speedboard. TODO(recording): the Speedboard tab.

## Deliberate failure

None.

## VERIFY

- Resolved: each rule's message, from real runs on 2026-12-12 in both the form (`/customers/new`, inline
  paragraph under the field) and the API (422 or 409 body). The form shows the server's messages for the length
  limits and the duplicate email, so both levels check the same words.
- Resolved: research/01 release notes: the HTML reporter "Speedboard" tab (tests sorted by slowness). Not on
  https://playwright.dev/docs/test-reporters (checked 2026-12-12), so name it from the release notes.
- Open: the outline wants "one UI test for the error summary"; Orderly's customer form has no error summary (only
  the sign-up page has one), so that test is left out.
- Open: the Speedboard tab is recorded by a person; durations change between runs, so the figures read on camera
  must be from that recorded run.
