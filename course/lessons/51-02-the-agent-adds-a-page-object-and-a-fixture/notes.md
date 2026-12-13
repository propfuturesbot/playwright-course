# 51.2 The agent adds a page object and a fixture

- **Type:** demo
- **Code:** `prompt.md`, `pages/date-picker.ts`, `fixtures.ts`, `date-picker.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The agent extends the framework, not just the tests: a new page object for the calendar date picker, its
fixture, and one test that proves it. `prompt.md` forces the small, proven addition: read the page first, assign
locators in the constructor (the 1.65 `useDefineForClassFields` change), register the `dueDate` fixture, add one
proving test, run typecheck, lint and the lesson checker before the test, and report elements with no stable
locator. The three files are the expected end state: `DatePicker.pick('2026-03-20')` opens the calendar, steps
forward month by month until the grid named "March 2026" shows, and clicks the day by its accessible name.

## Commands on camera

```sh
npm run typecheck
npm run lint
npm run lint:lessons
npx playwright test course/lessons/51-02-the-agent-adds-a-page-object-and-a-fixture --project=chromium --repeat-each=5
python3 course/tools/verify-lesson.py course/lessons/51-02-the-agent-adds-a-page-object-and-a-fixture
```

Real results on 2026-12-12: `npx eslint` on this folder exited 0 with no findings; the `--repeat-each=5` run
printed `5 passed (1.9s)`; `verify-lesson.py` (which runs the test, the lesson checker and `tsc --noEmit`)
printed `1 passed (1.7s)` and `VERIFY PASS`. The full-repo `npm run typecheck`, `npm run lint` and
`npm run lint:lessons` depend on other lessons being written at the same time; run them on recording day.

A real mistake made while writing this page object, worth showing: the first version checked
`await target.isVisible()` straight after clicking "Open calendar". The calendar had not rendered yet, so the
loop clicked "Next month" once too often and the day button was never found (the test timed out at
`date-picker.ts:58`). Waiting for the grid with `expect(this.grid).toBeVisible()` first fixed it.

## Deliberate failure

None.

## VERIFY

- Resolved: names from the running app (own Orderly on port 4174, 2026-12-12, browser clock fixed at
  2026-01-15): button "Open calendar", dialog "Choose date", buttons "Previous month" and "Next month", grid
  named after the month ("January 2026", through `aria-labelledby`), day buttons named by the long date
  ("Thursday, January 1, 2026"), textbox "Due date" whose `data-value` holds the ISO date (`web/TESTIDS.md`).
  The long-date format is the app's own (`web/src/lib/format.ts`: en-US, weekday, month long, UTC).
- Resolved: the calendar opens on the browser clock's month ("The browser clock decides which day is today",
  `DatePicker.tsx`), so the fixture fixes the clock with `page.clock.setFixedTime` (https://playwright.dev/docs/clock).
- Resolved: the 1.65 note on `useDefineForClassFields` (research/01, release notes 1.65) is why locators are set
  in the constructor; https://playwright.dev/docs/pom shows the same constructor shape.
- Resolved: elements with no stable locator, for the agent's report: none needed here. The empty grid cells
  before the 1st of a month have no name, but the page object never touches them.
- Open: the outline's real example is a "date-range picker page" that Orderly does not have. This lesson uses
  the order form's single "Due date" calendar instead; the owner approves the swap or the app gets the page.
- Open: `fixtures.ts` stands in for the framework's fixtures file (another part of the course); register
  `dueDate` there once it exists. The live agent session (reading the page, the diff, the four commands) is
  recorded by a person, and the narration follows what the agent really wrote.
