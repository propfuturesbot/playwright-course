# 31.8 Traces and debugging for agents: `--debug=cli` and `npx playwright trace`

- **Type:** demo
- **Code:** `due-label.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The lab 3 date failure (ORD-1033 "Due in 3 days" without a fixed clock) handed to a coding agent with only text
tools. `npx playwright test --debug=cli` pauses the test at the start and prints the command an agent uses to attach.
`npx playwright trace` reads a trace file from the terminal: `open` extracts it and prints its metadata, `actions`
lists the steps with the failed one marked, `errors` prints the error with its call log, `snapshot <id> --phase
after` prints the page's accessibility tree at that action, where the row reads "Overdue by 328 days", and `close`
removes the extracted data. `due-label.spec.ts` is the test after the fix that evidence leads to
(`page.clock.setFixedTime()`).

## Commands on camera

Real runs on 2026-12-12 with Playwright 1.66.0. The trace is from the failing version (see Deliberate failure),
run with `--trace on`; `<trace.zip>` stands for its path under `test-results/`.

```sh
npx playwright test due-label.spec.ts --debug=cli
npx playwright trace open <trace.zip>
npx playwright trace actions
npx playwright trace errors
npx playwright trace snapshot 13 --phase after
npx playwright trace close
npx playwright test due-label.spec.ts
```

`--debug=cli` (run on the failing version; it waits for an agent until stopped):

```text
Running 1 test using 1 worker

### The test is currently paused at the start

### Debugging Instructions
- Run "playwright-cli attach tw-fbb23a" to attach to this test
```

`trace open` (the Title and Start time lines left out; the title was the scratch copy's file name):

```text
  Browser:      chromium
  Platform:     darwin
  Playwright:   1.66.0
  Duration:     5.3s
  Actions:      29
  Pages:        1
  Network:      9 requests
  Errors:       1
  Attachments:  1
  Console:      0 messages
```

`trace actions` (excerpt):

```text
   10. 0:00.110  POST                                                        32ms
                 /api/test/workspaces
   11. 0:00.142  POST                                                        25ms
                 /api/auth/login
   12. 0:00.167  Navigate                                                    38ms
                 /orders
   13. 0:00.208  Expect "toBeVisible"                                        5.0s  ✗
                 getByRole('row', { name: /ORD-1033/ }).getByRole('cell', { name: 'Due in 3 days' })
```

`trace snapshot 13 --phase after` (excerpt of the printed tree):

```text
            - row [ref=f1e145]:
              - rowheader "ORD-1033" [ref=f1e146]:
                - link "ORD-1033" [ref=f1e147] [cursor=pointer]:
                  - /url: /orders/ord_033
              - cell "Carmen Abbot" [ref=f1e148]
              - cell "Paid" [ref=f1e149]
              - cell "High" [ref=f1e151]
              - cell "Overdue by 328 days" [ref=f1e153]
```

`npx playwright test due-label.spec.ts` (the fixed version, via `python3 course/tools/verify-lesson.py`,
chromium, fresh Orderly): `1 passed (842ms)`, `VERIFY PASS`.

## Deliberate failure

The failing version is the lab 3 one: in `due-label.spec.ts` delete the line
`  await page.clock.setFixedTime(new Date('2026-01-15T10:00:00Z'));`. `trace errors` on its trace:

```text
  ✗ Error
    at zz-red.spec.ts:16:5

    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('row', { name: /ORD-1033/ }).getByRole('cell', { name: 'Due in 3 days' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
```

(`zz-red.spec.ts` was the scratch copy's name; colour codes removed.)

## VERIFY

- Resolved: `--debug [mode]` with choices "inspector" and "cli" is in `npx playwright test --help` on 1.66.0
  ("Shortcut for "PWDEBUG=1" environment variable and "--timeout=0 --max-failures=1 --headed --workers=1"
  options"). The real run printed the attach line above.
- Resolved: `npx playwright trace --help` on 1.66.0 lists `open`, `close`, `actions`, `action`, `requests`,
  `request`, `console`, `errors`, `summary`, `snapshot`, `screenshot`, `attachments`, `attachment` and
  `install-skill`. The 1.59 release notes name only `open|actions|action|snapshot|close`; 1.66 has more. Options
  used: `snapshot --phase <before|action|after>` (from `trace snapshot --help`). `snapshot` "run a playwright-cli
  command against a DOM snapshot"; with no command it printed the page and the aria tree.
- Resolved: `trace snapshot` with the default phase printed the page before the table loaded; `--phase after`
  shows the rows. Use `--phase after` on camera.
- Open: attaching with `playwright-cli attach <id>` was not run (needs `playwright-cli` / `npx playwright cli`
  and an agent session). The real coding-agent session (prompt, its reading of the trace, its proposed fix) is
  recorded on camera.
- Open: the session id (`tw-...`), the "Overdue by N days" number and the timings change on every run.
