# 31.1 A debugging method: reproduce, isolate, observe, fix, prove

- **Type:** concept
- **Code:** `order-placed.spec.ts`, `prove.config.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

The five steps on one red order test. Reproduce: the CI server is slower than a laptop, so the test turns on
Orderly's delay switch (`localStorage` `orderly.delay` = 1000, so every API call takes one second) before it
places the order, and `--repeat-each 3` runs it three times on one worker with no retries. Isolate: the test is
split into three `test.step`s, so the failure names the step ("check the status"). Observe: the error says
`Expected: true, Received: false` at the line that read `isVisible()` once, right after the click, while the order
was still being saved. Fix: one web-first assertion, `await expect(status).toHaveText('Status: Placed')`, which
retries until the order page shows the status. Prove: the same `--repeat-each 3` run is green three times out of
three.

## Commands on camera

```sh
npx playwright test -c course/lessons/31-01-a-debugging-method-reproduce-isolate-observe-fix-prove/prove.config.ts --repeat-each 3
```

Real result on 2026-12-13 with the committed (fixed) test (macOS, Orderly on a private port with the same seed):

```text
Running 3 tests using 1 worker

  ✓  1 [chromium] › …/order-placed.spec.ts:8:1 › a placed order shows its status (2.6s)
  ✓  2 [chromium] › …/order-placed.spec.ts:8:1 › a placed order shows its status (2.6s)
  ✓  3 [chromium] › …/order-placed.spec.ts:8:1 › a placed order shows its status (2.6s)

  3 passed (8.6s)
```

## Deliberate failure

The red version, shown as an edit and never committed. Old text:
`    await expect(status).toHaveText('Status: Placed');`. New text:
`    expect(await status.isVisible()).toBe(true);`. Same command, real result on 2026-12-13:

```text
  ✘  1 [chromium] › …/order-placed.spec.ts:8:1 › a placed order shows its status (318ms)
  ✘  2 [chromium] › …/order-placed.spec.ts:8:1 › a placed order shows its status (290ms)
  ✘  3 [chromium] › …/order-placed.spec.ts:8:1 › a placed order shows its status (279ms)

  1) [chromium] › …/order-placed.spec.ts:8:1 › a placed order shows its status › check the status

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false

    > 39 |     expect(await status.isVisible()).toBe(true);

  3 failed
```

## VERIFY

- Resolved: Orderly's delay switch (`app/web/src/api/client.ts`: `orderly.delay` in localStorage becomes the
  `x-orderly-delay` header on every API call).
- Resolved: `isVisible()` answers once and does not wait; `toHaveText` retries
  (https://playwright.dev/docs/test-assertions); `--repeat-each` (https://playwright.dev/docs/test-cli).
- Open: the trace viewer, UI Mode and the VS Code debugger are not part of this recorded run.
