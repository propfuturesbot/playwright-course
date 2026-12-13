# 22.3 Page scripts: `addInitScript`, mocking browser APIs, `exposeFunction`

- **Type:** demo
- **Code:** `page-scripts.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Code that runs in the page before Orderly's own scripts. `page.addInitScript` replaces the read-only
`navigator.clipboard` with `Object.defineProperty`, with a value passed in as the argument: Orderly's "Copy email"
button on a customer page then shows its own error toast "Copying is not allowed in this browser." A second mock
forwards every `writeText` call to a function that lives in the test (`page.exposeFunction('recordCopy', ...)`),
and `page.evaluate` passes one argument from the test into the page. A third test uses an init script to set
`localStorage` before load, so Orderly's cookie banner (region "Cookie consent") is shown.

## Commands on camera

```sh
npx playwright test page-scripts.spec.ts
npx playwright test page-scripts.spec.ts --ui
```

Real result on 2026-12-12 (verify-lesson, chromium): `3 passed (977ms)`. VERIFY PASS. TODO(recording): UI mode,
and the DevTools Console reading the mocked `navigator.clipboard`.

## Deliberate failure

None.

## VERIFY

- Resolved: init scripts, a function with an argument (`page.addInitScript(value => {...}, value)`), mocking an API
  with no Playwright support before load, and `page.exposeFunction('logCall', msg => log.push(msg))`
  (research/01-playwright-docs.md, Mock browser APIs and Evaluating).
- Resolved: Orderly's copy handler `await navigator.clipboard.writeText(customer.email)` with the error toast
  "Copying is not allowed in this browser." and the success toast "Email copied"
  (`app/web/src/pages/CustomerDetail.tsx`); cus_001's email is `avery.abbot@example.test` (real page).
- Resolved (outline VERIFY): Orderly's cookie banner does NOT read `navigator.cookieEnabled`. It shows when the URL
  has `?consent=ask` or `localStorage['orderly.consent']` is "ask" (`app/web/src/components/ConsentBanner.tsx`).
  So the "cookies disabled" idea was replaced by the clipboard mock; the banner test only sets the storage key.
- Open: the docs' battery example is not used.
