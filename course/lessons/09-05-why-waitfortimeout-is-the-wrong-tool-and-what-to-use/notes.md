# 9.5 Why `waitForTimeout` is the wrong tool, and what to use

- **Type:** demo
- **Code:** `no-sleeps.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The slow dashboard with Orderly's delay switch on (`localStorage` key `orderly.delay` set to 1000 by
`page.addInitScript`, so every API call of the app takes one second longer). With no sleeps, the test still passes:
the spinner, then the report table, then the status badge "Ready", each a web-first assertion with a longer
`timeout` where the wait is known to be long. The second test uses `expect.poll` for a value that changes on the
server: the report status flips from "running" to "ready" after about 4 seconds.

## Commands on camera

```sh
npx playwright test no-sleeps.spec.ts
```

Real result on 2026-12-10: `2 passed` (7.0 s).

## Deliberate failure

The sleep version (`waitForTimeout` is banned by the lint config and the lesson checker, so this is never committed).
Edit `no-sleeps.spec.ts`:

- old text:
  ```
    await expect(
      page.getByRole('table', { name: 'Sales by category' }),
    ).toBeVisible({ timeout: 10_000 });
  ```
- new text:
  ```
    await page.waitForTimeout(3000);
    const table = page.getByRole('table', { name: 'Sales by category' });
    expect(await table.isVisible()).toBe(true);
  ```

Real output on 2026-12-10, run on a temporary copy (the test failed after 4.5 s):

```text
    Error: expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false

      22 |   await page.waitForTimeout(3000);
      23 |   const table = page.getByRole('table', { name: 'Sales by category' });
    > 24 |   expect(await table.isVisible()).toBe(true);
```

Three seconds is enough without the delay switch and too short with it: the sleep guesses, the assertion checks.

## VERIFY

- Resolved (outline VERIFY): the exact wording under `page.waitForTimeout` on the Page API page (labelled
  "Discouraged", listed under Deprecated): "Never wait for timeout in production. Tests that wait for time are
  inherently flaky." and "Note that page.waitForTimeout() should only be used for debugging."
- Resolved: `expect.poll(fn, { message, timeout, intervals })`, timeout default 5 seconds, intervals default
  `[100, 250, 500, 1000]` (assertions guide); `page.addInitScript` (evaluating guide).
- Resolved: the switch is named `x-orderly-delay` (request header) and `orderly.delay` (localStorage key the web app
  forwards), not `x-demo-delay` as the outline says (`app/README.md`). Status timing: `GET /api/reports/status` says
  `running` for about 4 seconds after the first call of a session (`app/server/CONTRACT-NOTES.md`).
- Open: the outline's "optimistic update" step is not in the spec (the dashboard has none). Timings compared in the
  HTML report were not looked at (needs a person at the browser).
