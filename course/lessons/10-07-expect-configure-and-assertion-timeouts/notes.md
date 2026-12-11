# 10.7 `expect.configure` and assertion timeouts

- **Type:** demo
- **Code:** `report-timeouts.spec.ts`, `ten-second-expect.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Three ways to give the slow dashboard more time, from narrow to wide. One assertion: `toBeVisible({ timeout:
10_000 })` on the sales report table. One group of checks: `const slowExpect = expect.configure({ timeout: 10_000
})`, used for the report status badge while the heading check keeps the 5 second default. The whole run:
`expect: { timeout: 10_000 }` in a config, shown in `ten-second-expect.config.ts` and run with `-c`. The wide
setting is shown last and with a warning: it also hides pages that got slow.

## Commands on camera

```sh
npx playwright test report-timeouts.spec.ts
npx playwright test -c course/lessons/10-07-expect-configure-and-assertion-timeouts/ten-second-expect.config.ts
```

Real results on 2026-12-10: `2 passed` for each. In the first run the report table appeared after about 3.4 s and
the badge said "Ready" after about 4.4 s. The badge is the case that needs `slowExpect`: with the plain 5 second
timeout it passed 6 of 6 times in a real run (`--repeat-each=6`, about 4.5 s each), which leaves half a second of
margin on a fast machine.

The second command ran the two tests one after the other (`Running 2 tests using 1 worker`: that config does
not set `fullyParallel`) and left no files behind when both passed.

## Deliberate failure

Edit `report-timeouts.spec.ts` (do not commit it), then run
`npx playwright test report-timeouts.spec.ts -g "own timeout"`:

- old text: `toBeVisible({ timeout: 10_000 });`
- new text: `toBeVisible({ timeout: 2_000 });`

Real output on 2026-12-10, on a temporary copy (`…` is the copy's path), after 2.1 s:

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('table', { name: 'Sales by category' })
    Expected: visible
    Timeout: 2000ms
    Error: element(s) not found

    Call log:
      - Expect "toBeVisible" getByRole('table', { name: 'Sales by category' }) with timeout 2000ms
      - waiting for getByRole('table', { name: 'Sales by category' })
```

## VERIFY

- Resolved: `expect.configure({ timeout: 10000 })` returns a pre-configured `expect` (the docs name it
  `slowExpect`); per-assertion `{ timeout }`; config `expect: { timeout: 10_000 }` (assertions page and Timeouts
  page, research file).
- Resolved (interview question 3): the test runner sets no default action timeout and no default navigation
  timeout; the Timeouts page lists only the 30 s test timeout and the 5 s expect timeout as defaults, and says
  "you should not need to change" the low-level ones.
- Open: the outline calls it "the 5-second report". In the built app `GET /api/reports/sales` answers after about
  3 s (`ORDERLY_REPORT_DELAY_MS`, default 3000) and the status is ready after about 4 s
  (`ORDERLY_REPORT_READY_MS`, default 4000). Say "about 3 seconds" and "about 4 seconds" on camera.
