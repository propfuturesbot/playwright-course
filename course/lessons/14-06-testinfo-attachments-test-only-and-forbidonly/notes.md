# 14.6 `testInfo`, attachments, `test.only` and `forbidOnly`

- **Type:** demo
- **Code:** `export-evidence.spec.ts`, `playwright.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`testInfo` as the second argument of a test: the export test prints `testInfo.title`, `testInfo.project.name` and
`testInfo.retry`, downloads Orderly's customers CSV and attaches the content to the report with
`testInfo.attach(name, { body, contentType })`, then writes a summary file under `testInfo.outputPath()` (a folder
that belongs to this test only) and attaches it by `path`. Then a `test.only` left in the file silently shrinks the
run to one test, and `--forbid-only` (the repo's `playwright.config.ts` sets `forbidOnly: !!process.env.CI`) turns
that into an error.

## Commands on camera

```sh
npx playwright test export-evidence.spec.ts
npx playwright show-report
```

Real result on 2026-12-12:

```text
Running 2 tests using 2 workers

export customers as CSV | chromium
attempt 1
  ✓  2 [chromium] › …/export-evidence.spec.ts:36:1 › customers page opens (198ms)
  ✓  1 [chromium] › …/export-evidence.spec.ts:5:1 › export customers as CSV (291ms)

  2 passed (1.8s)
```

The same run with the JSON reporter listed the attachments of the export test: `customers.csv` (`text/csv`,
inline body) and `summary` (`text/plain`, a copy of `summary.txt` stored by the reporter). The other test has none.

## Deliberate failure

"A forgotten `test.only`". Edit `export-evidence.spec.ts` (do not commit it):

- old text: `test('customers page opens', async ({ page }) => {`
- new text: `test.only('customers page opens', async ({ page }) => {`

Real output on 2026-12-12 of `npx playwright test export-evidence.spec.ts`: only one test runs, and nothing says
the other was dropped:

```text
  ✓  1 [chromium] › …/export-evidence.spec.ts:36:6 › customers page opens (127ms)

  1 passed (1.4s)
```

Then `npx playwright test export-evidence.spec.ts --forbid-only`:

```text
Error: item focused with '.only' is not allowed due to the '--forbid-only' CLI flag: "course/lessons/14-06-testinfo-attachments-test-only-and-forbidonly/export-evidence.spec.ts customers page opens"

   at course/lessons/14-06-testinfo-attachments-test-only-and-forbidonly/export-evidence.spec.ts:36

  34 | });
  35 |
> 36 | test.only('customers page opens', async ({ page }) => {
     |      ^
```

## VERIFY

- Resolved: `testInfo.attach(name, { body, contentType })` and `{ path }` (axe example in research/01 line 653, the
  `TestInfo.attach` doc comment in 1.66.0 `types/test.d.ts`); `testInfo.outputPath()` for unique paths
  (research/01 line 390); `testInfo.retry` (line 453); `testInfo.title`, `testInfo.project` (TestInfo type).
- Resolved: `forbidOnly: !!process.env.CI` (test-configuration, research/01 line 288) and the `--forbid-only` flag;
  the real error text above.
- Resolved: page facts from the running app: button "Export CSV", heading "Customers"; the CSV has a header and
  60 rows separated by CRLF (CONTRACT-NOTES, and the real run).
- Open (recording): the HTML report showing the two attachments; `CI=1 npx playwright test` as the second way to
  trip `forbidOnly`.
