# 28.2 Negative tests: 409 and 422

- **Type:** demo
- **Code:** `refusals.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A table of invalid customer payloads runs through one parameterised test, one test per row: no name, a bad email,
a three-letter country, an unknown tier, notes over 500 characters. Each asserts the exact status, 422, and the
whole error body, so the right field and message are checked, not only "it failed". Then a duplicate create: the
same email in another letter case is refused with 409 `duplicate_email`. Every test works in its own fresh
workspace.

## Commands on camera

```sh
npx playwright test refusals.spec.ts
npx playwright test refusals.spec.ts --ui
```

Real result on 2026-12-12, `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly): `6 passed (843ms)`, VERIFY PASS (five `422 for ...` tests and the 409 test).

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY): the exact Orderly answers from real calls on 2026-12-12: 422
  `{ error: { code: "validation_error", message: "Validation failed.", fields: { <field>: <message> } } }` with the
  five messages used in the code; 409 `duplicate_email`, message and `fields.email` "A customer with this email
  already exists."; emails are lower-cased, so another case is the same customer (app/server/CONTRACT-NOTES.md).
- Resolved: the client form blocks the same inputs (`/customers/new` shows "Name is required." and "Enter a valid
  email address." before any request, checked with an accessibility snapshot).
- Resolved: parameterised tests with a `for` loop (research/01, test parameterize).
