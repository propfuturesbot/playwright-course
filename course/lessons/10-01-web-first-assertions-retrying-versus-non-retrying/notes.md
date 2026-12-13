# 10.1 Web-first assertions: retrying versus non-retrying

- **Type:** demo
- **Code:** `retrying.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The first test reads "Confirm booking" on `/playground/waiting` once with `isEnabled()` and checks the value once
with `toBe(false)`: right after the page loads, the button is still disabled. Then the retrying
`await expect(confirm).toBeEnabled()` asks again and again until the button is enabled, inside the 5 second expect
timeout. The second test saves a customer in a fresh workspace and checks the "Customer saved" toast with a locator
assertion, which is awaited and retried. The one-shot read carries an `eslint-disable-next-line` comment, because
the `playwright/prefer-web-first-assertions` lint rule flags exactly that pattern (real `npx eslint` error:
"Replace isEnabled() with toBeDisabled()").

## Commands on camera

```sh
npx playwright test retrying.spec.ts
```

Real result on 2026-12-13: `2 passed`, with the default config and again with workers 1, video on and slowMo 500.

## Deliberate failure

Expect the one-shot read to already be true (do not commit it):

- old text: `  expect(enabledNow).toBe(false);`
- new text: `  expect(enabledNow).toBe(true);`

Real output on 2026-12-13, run on a temporary copy (it fails at once, with no retry):

```text
    Error: expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false
```

## VERIFY

- Resolved: test-assertions page: async matchers on a locator, page or response retry until they pass or the
  expect timeout ends (5 seconds by default) and must be awaited; generic matchers like `toBe()` check once, and
  using them on page state can make a test flaky. Orderly: "Confirm booking" is enabled 3 s after load; the toast
  region is `role="status"` named "Notifications".
- Open: none.
