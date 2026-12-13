# Debugging session 47: The mock that worked in the agent's session

## The situation

In its Playwright MCP session (with `--caps=network`, on a scratch Orderly at port 4171), the agent found the exchange-rates call with `browser_network_requests`, mocked it with `browser_route`, and saw the widget show `2.0000`. It then wrote this test. On your machine the widget shows the real rates and the test fails.

## Your task

Run the test. Read the received list, decide whether the mock ran at all, and fix the route so it works on any port.

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4100 npx playwright test -c course/production/activities 47-playwright-mcp/debug/broken.spec.ts
```

Read the error, find the bug, fix it in a copy of `broken.spec.ts`, and run it again until it passes. Do not look at `fixed.spec.ts`.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// Written by the agent after its MCP session (scratch Orderly
// on port 4171). browser_network_requests had listed the call as
// [GET] http://localhost:4171/api/widgets/rates => [200] OK
test.beforeEach(async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
});

test('the widget shows a mocked rate', async ({ page }) => {
  await page.route('http://localhost:4171/api/widgets/rates', (route) =>
    route.fulfill({
      json: {
        base: 'USD',
        asOf: '2026-01-15T09:00:00.000Z',
        rates: { EUR: 2 },
      },
    }),
  );
  await page.goto('/dashboard');

  const widget = page.getByRole('region', { name: 'Exchange rates' });
  await expect(widget.getByRole('listitem')).toHaveText([
    'USD to EUR2.0000',
  ]);
});
```

## Hints

1. The received list has four real rates (0.9200, 0.7900, ...). Did the route handler run at all?
2. Look at the URL in `page.route(...)`. Where did the agent copy it from, and which port is Orderly on in your run?
3. What pattern did the agent pass to `browser_route` in its session? (Lecture 47.4 shows the call.)

## Questions

1. Why did the same mock work in the agent's session and fail in the test?
2. Which tool group gave the agent `browser_route`, and what does the server answer after the call?
3. What should a reviewer look for in any test an agent writes after an MCP session?

## Solution

The route is a full URL with the agent's scratch port, `http://localhost:4171/api/widgets/rates`. In this run Orderly is on another port, so the route never matches and the real rates arrive. Use the pattern the agent's own `browser_route` call used:

```ts
await page.route('**/api/widgets/rates', (route) =>
```

Why: in Lecture 47.4 the agent's `browser_route` call used the pattern `**/api/widgets/rates`, and `browser_network_requests` listed `[GET] http://localhost:4171/api/widgets/rates`, the scratch port of that session. A route pattern must match the whole URL, and `**` matches any scheme, host and port before the path (Lecture 21.6). The agent copied a fact that was true only in its session. (If you happen to run Orderly on port 4171, the broken test passes: that is exactly why it is a bug.)

## Answers to the questions

1. The session's Orderly was on port 4171 and the URL with that port matched there. The test runs against whatever `baseURL` the config gives, so the copied full URL no longer matches (Lecture 47.4).
2. The `network` group, turned on with `--caps=network` (the course's `.mcp.json` turns on `network` and `storage`). The server answered `Route added for pattern: **/api/widgets/rates` and the Playwright code it ran, `page.context().route('**/api/widgets/rates', ...)` (Lecture 47.4).
3. Values copied from the session that belong to that session only: ports, hosts, refs like `e113` (which go stale, Lecture 47.3), and data from that run. The agent's tool answers show the Playwright code they ran; compare the test with that code (Lectures 47.1, 47.4).

## Verified runs

Run on 2026-12-13 (macOS, Playwright 1.66.0, Orderly started by the shared config with an in-memory database, `ORDERLY_PORT=4257`). Real output, trimmed to the lines that matter.

`broken.spec.ts`:

```text
  ✘  1 course/production/activities/47-playwright-mcp/debug/broken.spec.ts:12:1 › the widget shows a mocked rate (5.2s)

    Error: expect(locator).toHaveText(expected) failed

    Locator: getByRole('region', { name: 'Exchange rates' }).getByRole('listitem')
    Timeout: 5000ms
    - Expected  - 1
    + Received  + 4

      Array [
    -   "USD to EUR2.0000",
    +   "USD to EUR0.9200",
    +   "USD to GBP0.7900",
    +   "USD to INR83.1000",
    +   "USD to JPY148.5000",
      ]
  ...
  1 failed
```

`fixed.spec.ts` with `--repeat-each=3`:

```text
  ✓  1 course/production/activities/47-playwright-mcp/debug/fixed.spec.ts:13:1 › the widget shows a mocked rate (162ms)
  3 passed (1.4s)
```
