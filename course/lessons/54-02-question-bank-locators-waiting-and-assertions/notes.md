# 54.2 Question bank: locators, waiting and assertions

- **Type:** interview
- **Code:** `answers.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One spec, four tests, each backing a group of interview answers on Orderly. Locators: the customers table by role,
a click on all its rows caught as a strict mode violation (its real first line is logged), and the fix by
`filter({ hasText })` to one row, not `.first()`. Waiting: a trial click on "Send report" while the playground
overlay covers it logs the real "intercepts pointer events" line, then a normal click waits for the overlay and
lands. Assertions: a web-first toast assertion, `expect.poll` retrying one value, `toPass` retrying a block.
Visible only and shadow DOM: `visible()`, an open shadow root found by role, the closed one not found, and an aria
snapshot of the customers heading.

## Commands on camera

```sh
npx playwright test course/lessons/54-02-question-bank-locators-waiting-and-assertions
```

Real result on 2026-12-13: `4 passed (7.4s)`. Logged lines:

```text
locator.click: Error: strict mode violation: getByRole('table', { name: 'Customers' }).getByRole('row') resolved to 11 elements:
    - <div class="cover-overlay" data-testid="cover-overlay">Loading...</div> intercepts pointer events
```

Run on the Mac with the same settings the recording worker uses (testDir = this folder, chromium, 1 worker, no retries in the config, video on, slowMo 500) against a fresh Orderly (in-memory database, seed 2026-01-15) started on a scratch port, because the shared Orderly on port 4100 was being restarted by other runs at the time.

## Deliberate failure

None.

## VERIFY

- Resolved: strict mode, `filter`, `visible()` (7.7, 7.5, 7.9), actionability and `trial` (9.1), web-first
  assertions, `expect.poll`, `toPass` (10.1, 10.6), aria snapshots (23.5) as used in the earlier lessons.
- Resolved: page names from the real app: table "Customers", row "Avery Abbot", "Send report" and its overlay
  (2 s, `/playground/waiting`), "Show brief toast" and the status "Notifications" (`/playground/dialogs`), "Apply
  coupon" twice with one hidden (`/playground/locators`), "Add to count" and the closed "Reveal code"
  (`/playground/shadow`).
- Open: questions 10 (`fill` or `pressSequentially`) and 11 (bare `-u`) are answered in the film only.
