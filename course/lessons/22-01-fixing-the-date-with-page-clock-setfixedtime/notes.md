# 22.1 Fixing the date with `page.clock.setFixedTime`

- **Type:** demo
- **Code:** `due-labels.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Orderly's `/orders` page shows due dates relative to the browser's today ("Due today", "Due in 3 days",
"Overdue by 331 days") and the absolute date in the label's `title`. `page.clock.setFixedTime` is called before
`page.goto`, so the page reads a chosen today. The same test runs twice with two fixed dates: ORD-1040 (due
2026-01-15) reads "Due today" on 2026-01-15 and "Due in 3 days" on 2026-01-12, while its `title` stays
"Jan 15, 2026". Without the fake clock, the same row read "Overdue by 331 days" on 2026-12-12.

## Commands on camera

```sh
npx playwright test due-labels.spec.ts
```

Real result on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium): `2 passed (908ms)`, tests
"ORD-1040 on 2026-01-12" and "ORD-1040 on 2026-01-15". VERIFY PASS.

Mention only (no code): `timezoneId` in `use` changes the browser's time zone; the test runner process takes its
zone from the `TZ` environment variable. The fake clock changes the browser only; the server's clock is untouched.

## Deliberate failure

None.

## VERIFY

- Resolved: `page.clock.setFixedTime(date)` fixes `Date.now()` and `new Date()` while timers keep running, and is the
  recommended approach (research/01-playwright-docs.md, Clock).
- Resolved: Orderly reads the clock once on mount (`useNow()` in `app/web/src/lib/hooks.ts`) and counts UTC
  calendar days (`dueLabel` in `app/web/src/lib/format.ts`). Order due dates cycle -10, -3, -1, 0, +1, +3, +7,
  +14, +30 days from the seed day (`app/server/CONTRACT-NOTES.md`): ORD-1040 is due on the seed day,
  2026-01-15. Real snapshot of `/orders` on 2026-12-12 without a clock: "Overdue by 331 days".
- Resolved: the `title` holds `formatDate` output, "Jan 15, 2026".
- Open: the timezoneId/TZ sentence was taken from the outline and the emulation page summary; re-read
  https://playwright.dev/docs/emulation before narrating it.
