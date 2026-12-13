# 2.6 How Playwright's approach differs from Selenium and Cypress

- **Type:** demo
- **Code:** `auto-wait.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The concept lecture compares ideas only; the code shows the two Playwright sides of that comparison on Orderly, and
no code from other tools. The first test checks that "Confirm booking" on `/playground/waiting` is disabled, then
clicks it with no sleep and no wait call: the click waits on its own until the button is enabled, and the web-first
assertion waits for "Booking confirmed". The second test shows that every test gets a fresh browser context: the
other test signed in, yet this context has no cookies and `/dashboard` sends it to the sign-in page.

## Commands on camera

```sh
npx playwright test auto-wait.spec.ts
```

Real result on 2026-12-13: `2 passed`, with the default config and again with workers 1, video on and slowMo 500.

## Deliberate failure

None.

## VERIFY

- Resolved: actionability page: before a click Playwright waits for the element to be visible, stable, receiving
  events, enabled (and not inert); web-first assertions retry. Browser contexts page: each test gets a new,
  isolated context. Orderly SPEC: `/playground/waiting` has a button that becomes enabled after 3 s; app routes
  without a session redirect to `/login?next=<path>`.
- Open: anything said about how Selenium or Cypress work inside stays out of the code and must come from their own
  docs (outline VERIFY).
