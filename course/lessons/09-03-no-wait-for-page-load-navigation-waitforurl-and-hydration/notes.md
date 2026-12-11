# 9.3 No "wait for page load": navigation, `waitForURL` and hydration

- **Type:** demo
- **Code:** `navigation.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Sign-in with no load waits: `page.goto()` waits for `load`, the actions wait for their elements, and after the click
`page.waitForURL('**/dashboard')` waits for the redirect; `expect(page).toHaveURL()` is the retrying assertion on the
same thing. The second test uses the Playground's late-hydrated "Subscribe" button, which looks ready at once but
ignores clicks for 2 seconds. The test waits for the app's `data-hydrated="true"` signal; the comment says the real
fix belongs in the app.

## Commands on camera

```sh
npx playwright test navigation.spec.ts
npx playwright test navigation.spec.ts --ui
```

Real result on 2026-12-10: `2 passed`.

## Deliberate failure

Click before hydration. Edit `navigation.spec.ts` (do not commit it): delete the line

`  await expect(subscribe).toHaveAttribute('data-hydrated', 'true');`

The click lands in the first 2 seconds and does nothing. Real output on 2026-12-10, run on a temporary copy:

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByText('Subscribed (1 click)')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toBeVisible" getByText('Subscribed (1 click)') with timeout 5000ms
      - waiting for getByText('Subscribed (1 click)')
```

## VERIFY

- Resolved: `page.goto()` waits for `load` ("defaults to `load`", Page API); no "page loaded" wait is needed because
  actions auto-wait; `page.waitForURL('**/login')` after the click; hydration (clicks that do nothing, check with
  "Slow 3G", fix by keeping controls disabled until hydration completes) are from the Navigations guide.
  `page.waitForNavigation` is deprecated: "This method is inherently racy, please use page.waitForURL() instead."
- Resolved (outline VERIFY): Orderly has a slow-hydration case: button "Subscribe" on `/playground/waiting`, click
  handler attached 2 seconds after load, hook `data-hydrated` (`app/web/TESTIDS.md`), result "Subscribed (1 click)".
- Open: the DevTools "Slow 3G" part and the UI mode timeline are interactive and were not done here.
