# 18.1 The timeout map

- **Type:** demo
- **Code:** `clocks.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Four tests, each failing on purpose, each running out a different clock, and each error names its clock. The
expect clock: the default 5 seconds on the dashboard's report status, made slow with Orderly's delay switch
(`orderly.delay` 2000 ms on every API call; said out loud on camera). The action clock: the runner sets none, so the
test gives one click 1 second on "Confirm booking", which `/playground/waiting` enables after 3 seconds. The
navigation clock: also none by default; `waitForURL` gets 2 seconds for a page the dashboard never opens. The test
clock: 30 seconds by default, here `test.setTimeout(3_000)`, which stops an assertion that was allowed 10 seconds.

## Commands on camera

```sh
npx playwright test
```

(generated recording config, testDir = this folder). Real result on 2026-12-13, run with `--project=chromium
--workers=1` and again with video on and slowMo 500: `4 failed`. Errors, in order (paths shortened):

```text
    Error: expect(locator).toHaveText(expected) failed
    Locator: getByTestId('report-status')
    Expected: "Report status: Ready"
    Received: "Report status: Running"
    Timeout:  5000ms

    TimeoutError: locator.click: Timeout 1000ms exceeded.
          - element is not enabled

    TimeoutError: page.waitForURL: Timeout 2000ms exceeded.

    Test timeout of 3000ms exceeded.
    Error: expect(locator).toHaveText(expected) failed
      - Expect "toHaveText" getByTestId('report-status') with timeout 10000ms
```

## Deliberate failure

The whole file is the deliberate failure: every test fails on purpose, as shown above. Nothing else is edited.

## VERIFY

- Resolved: test timeout 30 s, expect timeout 5 s, no default action or navigation timeout in the test runner, no
  default `globalTimeout` (https://playwright.dev/docs/test-timeouts; research/01 section 7.0 item 19). The
  "Enabled after 3 seconds" button "Confirm booking" is in app/web/src/pages/playground/Waiting.tsx; the delay
  switch is in app/web/src/api/client.ts.
- Open: the report-status element appears only after the first delayed API answer, so with a much larger delay
  the expect error says "element(s) not found" instead of "Running"; keep 2000 ms.
- Resolved: this folder fails on purpose, so the root `playwright.config.ts` lists it in `testIgnore`; the
  plain `npx playwright test` run (and CI) skips it. Run it with the command above.
