# 6.5 The HTML report and reading a failure message

- **Type:** demo
- **Code:** `customers-page.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

How to read a failed assertion from top to bottom: which assertion (`toHaveText`), which locator, what was
expected, what was received, how long it waited, the call log, and the line in the file. Then the same failure in
the HTML report.

## Commands on camera

```sh
npx playwright test course/lessons/06-05-the-html-report-and-reading-a-failure-message
npx playwright show-report
```

The lesson folder, not the bare file name: `npx playwright test customers-page.spec.ts` now also runs
`course/lessons/33-06-…/customers-page.spec.ts` (3 tests instead of 1). Checked on 2026-12-13.

Real result of the committed file on 2026-12-10: `1 passed`. `npm run report` is the same as the second command.

This repository sets the HTML reporter to `open: 'never'`, so the report does not open by itself here. The
reporter's default is `'on-failure'`; that is what "the report opens on its own after a failure" refers to.

## Deliberate failure

Edit `customers-page.spec.ts` (do not commit it):

- old text: `'Showing 1 to 10 of 60 customers',`
- new text: `'Showing 1 to 10 of 61 customers',`

Real output of that edit on 2026-12-10, run on a temporary copy (so the path in the first lines was the copy's;
on camera it is this folder's file):

```text
    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByText('Showing')
    Expected: "Showing 1 to 10 of 61 customers"
    Received: "Showing 1 to 10 of 60 customers"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveText" getByText('Showing') with timeout 5000ms
      - waiting for getByText('Showing')
        14 × locator resolved to <p class="row-count">Showing 1 to 10 of 60 customers</p>
           - unexpected value "Showing 1 to 10 of 60 customers"

      13 |
      14 |   const summary = page.getByText('Showing');
    > 15 |   await expect(summary).toHaveText(
         |                         ^
      16 |     'Showing 1 to 10 of 61 customers',
      17 |   );
      18 | });
```

The test took 5.3 seconds: the assertion kept retrying for its full 5 seconds. The number before `×` (14 here)
can differ from run to run.

## VERIFY

- Resolved: the wording above is from a real run. `Timeout: 5000ms` is the `expect` timeout the docs give
  (5 seconds); the 30 second test timeout is from the docs and was not reached in this run.
- Open: the outline wants a real failure from Orderly's buggy build. The build exists since 2026-12-13
  (`?build=buggy` or the `x-orderly-build: buggy` header, app/README.md "The buggy build", commit 2d25e78); the failure here is still a described edit. Replace it with a buggy-build run if wanted.
- Open: `npx playwright show-report` and the report's filters were not opened here (they need a person at the
  browser). The run did write `playwright-report/index.html`.
- Open: to film the report opening by itself, the run needs `open: 'on-failure'`. The docs name the environment
  variable `PLAYWRIGHT_HTML_OPEN` for that; it was not run here.
