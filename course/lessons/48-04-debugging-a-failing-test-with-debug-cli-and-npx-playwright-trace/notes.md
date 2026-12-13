# 48.4 Debugging a failing test with `--debug=cli` and `npx playwright trace`

- **Type:** demo
- **Code:** `customer-saved.spec.ts`
- **Playwright:** 1.66.0, `playwright-cli` from the same install (`npx playwright cli`)

## What it demonstrates

An agent debugging a red test without a UI. `--debug=cli` pauses the test and prints an attach line; the agent
attaches with `playwright-cli attach`, runs to the failing line with `pause-at`, looks with `find`, `requests` and
`console`, then `resume`s. Afterwards `npx playwright trace` reads the same failure from the trace as text. The
question it answers: is the app wrong, or the test? Here the test is wrong: it waits for "Customer created" while
the app says "Customer saved", the request returned 201, and the console is empty.

The outline's real example is a test failing against Orderly's buggy build. This lesson was written before the
buggy build existed (it exists since 2026-12-13, (`?build=buggy` or the `x-orderly-build: buggy` header, app/README.md "The buggy build", commit 2d25e78)), so it shows the same commands on a failure where the test
is stale. The app-is-wrong half is not written yet (see VERIFY).

## Commands on camera

```sh
npx playwright test customer-saved.spec.ts
PLAYWRIGHT_HTML_OPEN=never npx playwright test customer-saved.spec.ts --debug=cli
npx playwright cli attach <id from the attach line>
npx playwright cli -s=<id> step-over
npx playwright cli -s=<id> pause-at customer-saved.spec.ts:18
npx playwright cli -s=<id> find "Customer saved"
npx playwright cli -s=<id> requests --filter=customers
npx playwright cli -s=<id> console error
npx playwright cli -s=<id> resume
npx playwright trace open test-results/<test folder>/trace.zip
npx playwright trace actions
npx playwright trace errors
npx playwright trace snapshot 15 -- find "Customer"
npx playwright trace close
```

`python3 course/tools/verify-lesson.py` on this folder (the committed, passing test), 2026-12-12: `1 passed (992ms)`, `VERIFY PASS` (chromium,
fresh Orderly on port 4100).

The debugging run below was made on 2026-12-12 with the edit from "Deliberate failure", on a scratch copy of the
spec (`lessons/48-04/customer-saved.spec.ts`) with a scratch config (`baseURL` port 4171, `trace: 'on'`).

```text
$ PLAYWRIGHT_HTML_OPEN=never npx playwright test lessons/48-04 --debug=cli
Running 1 test using 1 worker

### The test is currently paused at the start

### Debugging Instructions
- Run "playwright-cli attach tw-385a1c" to attach to this test
$ npx playwright cli attach tw-385a1c                       (first run)
### Session `tw-385a1c` created, attached to `tw-385a1c`.
### Paused
- Navigate /customers/new at lessons/48-04/customer-saved.spec.ts:11
$ npx playwright cli -s=tw-385a1c step-over                 (first run)
### Paused
- Fill "Rui Tanaka" getByLabel('Name') at lessons/48-04/customer-saved.spec.ts:12
(second run, attach line tw-d6061f, attached the same way)
$ npx playwright cli -s=tw-d6061f pause-at lessons/48-04/customer-saved.spec.ts:18
### Page
- Page URL: http://localhost:4171/customers/new
- Page Title: New customer · Orderly
### Paused
- Expect "toContainText" getByRole('status', { name: 'Notifications' }) at lessons/48-04/customer-saved.spec.ts:18
$ npx playwright cli -s=tw-d6061f find "Customer saved"
### Result
Found 1 match for "Customer saved":
$ npx playwright cli -s=tw-d6061f requests --filter=customers
7. [POST] http://localhost:4171/api/customers => [201] Created
8. [GET] http://localhost:4171/api/customers/cus_061 => [200] OK
$ npx playwright cli -s=tw-d6061f console error
Total messages: 0 (Errors: 0, Warnings: 0)
$ npx playwright cli -s=tw-d6061f resume
### Events
- Current tab was closed: http://localhost:4171/customers/cus_061
```

The test then failed (output under "Deliberate failure"). `pause-at` must name the line the step reports (18, the
`toContainText` line), not the line where `await expect(` starts: `pause-at ...:16` ran the test to its end.

Trace, same failure:

```text
$ npx playwright trace open .../trace.zip
  Playwright:   1.66.0
  Title:        48-04/customer-saved.spec.ts:7 › saving a customer confirms it
  Duration:     5.3s
  Actions:      25
$ npx playwright trace actions
   10. 0:00.126  POST                                                        34ms
                 /api/test/workspaces
   ...
   15. 0:00.252  Click                                                       35ms
                 getByRole('button', { name: 'Save' })
   16. 0:00.288  Expect "toContainText"                                      5.0s  ✗
                 getByRole('status', { name: 'Notifications' })
$ npx playwright trace errors
  ✗ Error
    at customer-saved.spec.ts:18:5
    Error: expect(locator).toContainText(expected) failed
```

`npx playwright trace snapshot 15 -- find "Customer"` ran `find` against the DOM snapshot of action 15.

## Deliberate failure

Edit `customer-saved.spec.ts` (do not commit it):

- old text: `  ).toContainText('Customer saved');`
- new text: `  ).toContainText('Customer created');`

Real output on 2026-12-12 (scratch copy, port 4171):

```text
    Error: expect(locator).toContainText(expected) failed

    Locator: getByRole('status', { name: 'Notifications' })
    Expected substring: "Customer created"
    Received string:    ""
    Timeout: 5000ms

    Call log:
      - Expect "toContainText" getByRole('status', { name: 'Notifications' }) with timeout 5000ms
      - waiting for getByRole('status', { name: 'Notifications' })
        2 × locator resolved to <div role="status" aria-live="polite" class="toast-region" aria-label="Notifications"></div>
          - unexpected value ""
        10 × locator resolved to <div role="status" aria-live="polite" class="toast-region" aria-label="Notifications">…</div>
           - unexpected value "Customer saved"
```

The call log is the evidence: the app showed "Customer saved" ten times while the assertion waited. "Received ''"
only means the toast had gone by the end of the timeout.

## VERIFY

- Resolved: `--debug=cli` and the attach line, `attach`, `step-over`, `pause-at <file>:<line>`, `resume`, `find`,
  `requests --filter`, `console` match https://playwright.dev/agent-cli/commands/test-debugging and the 1.66.0
  `playwright-cli --help`; all were run above.
- Resolved (outline VERIFY): `npx playwright trace --help` on 1.66.0 lists `open`, `close`, `actions`, `action`,
  `requests`, `request`, `console`, `errors`, `summary`, `snapshot`, `screenshot`, `attachments`, `attachment`,
  `install-skill`. `open`, `actions`, `errors`, `snapshot` and `close` were run above.
- Open: **the buggy build** now exists (2026-12-13). The outline's real example (a test failing against the
  buggy build, app or test?) can be added; 38.8 run 4 and 53.2 have real buggy-build failures to reuse. Owner to
  decide whether to add it.
- Open: with `--debug=cli` the run summary also printed "1 error was not a part of any test, see above for
  details" with no other error in the output. Look again on the recording machine before narrating it.
- Open: the live agent session (the agent attaching and reasoning). TODO(recording).
