# 10.6 `expect.poll` and `toPass`

- **Type:** demo
- **Code:** `report-status.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Retrying something that is not a locator. The dashboard's sales report status flips from `running` to `ready`
about 4 seconds after the first status call of a session. `expect.poll` calls the API behind the status badge,
`GET /api/reports/status`, until it returns `ready`, with a `message` and a `timeout` of 10 seconds. `toPass`
retries a whole block, "reload the page, then the badge must say Ready within half a second", with `intervals`
and a `timeout`, because `toPass` has no timeout of its own (0) and does not use the expect timeout.

## Commands on camera

```sh
npx playwright test report-status.spec.ts
npx playwright test report-status.spec.ts --ui
```

Real result of the first command on 2026-12-10: `2 passed`; the `expect.poll` test took about 5.0 s and the
`toPass` test about 4.2 s. The `--ui` run (to show the repeated attempts) is interactive and was not run here.

## Deliberate failure

Edit `report-status.spec.ts` (do not commit it), then run
`npx playwright test report-status.spec.ts -g "poll the API"`:

- old text: `    .toBe('ready');`
- new text: `    .toBe('done');`

Real output on 2026-12-10, on a temporary copy (`…` is the copy's path). The test ran for 10.0 s, the poll's own
timeout:

```text
    Error: the sales report should become ready

    the sales report should become ready

    expect(received).toBe(expected) // Object.is equality

    Expected: "done"
    Received: "ready"

    Call Log:
    - Timeout 10000ms exceeded while waiting on the predicate
```

## VERIFY

- Resolved (outline VERIFY "endpoint used for the status poll"): `GET /api/reports/status`, which returns
  `{ status: "running" | "ready", startedAt, readyAt }` (`app/server/CONTRACT-NOTES.md`). The clock starts with
  the first call of a session, and each test signs in afresh, so each test gets its own clock.
- Resolved: defaults from the assertions page, re-read on 2026-12-10: `expect.poll` timeout 5 seconds ("Pass 0
  to disable timeout"), intervals `[100, 250, 500, 1000]`; "by default `toPass` has timeout 0 and does not respect
  custom expect timeout".
- Resolved: the badge is test id `report-status` (`app/web/TESTIDS.md`); its full text includes a visually hidden
  prefix, so the expected text is `Report status: Ready`.
- Open: the inner `toHaveText` in the `toPass` block has `timeout: 500`. Without it, each inner attempt would wait
  the full 5 s expect timeout, and the block would retry far less often. Say this on camera; it was not measured
  as a separate run.
