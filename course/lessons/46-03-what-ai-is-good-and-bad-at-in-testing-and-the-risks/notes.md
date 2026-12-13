# 46.3 What AI is good and bad at in testing, and the risks

- **Type:** demo
- **Code:** `green-but-wrong.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

False confidence, on Orderly's dashboard. The draft `dashboard loads` sleeps three seconds with
`new Promise((done) => setTimeout(done, 3000))`, then checks the "Sales by category" table: green. The sleep is
a fixed wait, against our rules (the course bans `waitForTimeout` by name; a hand-made sleep slips past that). The
reviewed test waits for the app's own signal, `report-status` reading "Report status: Ready", then checks the
table. The third test lints this very file with ESLint's Node API and the repo's config: 0 errors, 0 warnings.
Green and lint-quiet; only a reviewer (checklist item 6 in 35.4: "No sleeps") catches the sleep.

No agent session is shown or claimed: the draft was written for this demo in the shape the outline describes.

## Commands on camera

```sh
npx playwright test course/lessons/46-03-what-ai-is-good-and-bad-at-in-testing-and-the-risks --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
Running 3 tests using 1 worker
  ✓  1 [chromium] › …/green-but-wrong.spec.ts:12:1 › dashboard loads (3.2s)
  ✓  2 [chromium] › …/green-but-wrong.spec.ts:21:1 › the sales report finishes loading (4.4s)
ESLint: 0 errors, 0 warnings
  ✓  3 [chromium] › …/green-but-wrong.spec.ts:35:1 › lint has nothing to say about the draft (966ms)
  3 passed (9.5s)
```

A probe run the same day (not kept): in a fresh workspace the table appeared 3323 ms after `goto` while the status
still read "Report status: Running", and read "Ready" three seconds later. So the sleep proves nothing about the
report: `toBeVisible()` would have waited for the table by itself, and the table shows before the job is ready.

## Deliberate failure

None.

## VERIFY

- Resolved: `GET /api/reports/status` is `running` for about 4 seconds after a session's first call, then `ready`
  (`app/server/src/routes/misc.ts`); the dashboard polls it once a second (`Dashboard.tsx`).
- Resolved: `eslint-plugin-playwright`'s recommended config (2.12.2) has `no-wait-for-timeout`, which does not see
  a `setTimeout` sleep; the run above shows 0 warnings.
- Open: the real agent session that writes a fixed wait (outline "Real on screen") is not recorded here.
