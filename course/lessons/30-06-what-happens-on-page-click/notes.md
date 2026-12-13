# 30.6 What happens on `page.click()`

- **Type:** concept
- **Code:** `covered-click.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

One click under a cover, read from Playwright's own call log. Orderly's `/playground/waiting` has the exercise
"Covered by an overlay for 2 seconds": a `Loading...` overlay (`data-testid="cover-overlay"`) lies over the
"Send report" button for two seconds. The test first clicks with a 500 ms timeout and prints the `TimeoutError`:
its call log shows the locator resolving to the button, "waiting for element to be visible, enabled and stable",
"element is visible, enabled and stable", scrolling into view, then the overlay `intercepts pointer events` and
"retrying click action", with waits of 20, 100 and 500 ms between attempts. Then the plain `click()` with the default
timeout: no sleep, Playwright keeps retrying until the overlay is gone, and "Report sent" appears. (Orderly's order
form has no spinner over Save; the playground's overlay is the same situation.)

## Commands on camera

```sh
npx playwright test course/lessons/30-06-what-happens-on-page-click --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
TimeoutError: locator.click: Timeout 500ms exceeded.
Call log:
  - waiting for getByRole('region', { name: 'Covered by an overlay for 2 seconds' }).getByRole('button', { name: 'Send report' })
    - locator resolved to <button type="button" class="button">Send report</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="cover-overlay" data-testid="cover-overlay">Loading...</div> intercepts pointer events
    - retrying click action
    - waiting 20ms
    ...
    - retrying click action
      - waiting 100ms
    ...
  - retrying click action
    - waiting 500ms

  ✓  1 [chromium] › …/covered-click.spec.ts:13:1 › a click waits until nothing covers the button (2.6s)
  1 passed (3.0s)
```

The number of attempts in the call log depends on timing (slowMo in the recording); the lines themselves do not.

## Deliberate failure

None (the short-timeout click fails on purpose inside the test and its error is printed).

## VERIFY

- Resolved: the actionability checks for click (visible, stable, receives events, enabled) and retry on
  "intercepts pointer events": https://playwright.dev/docs/actionability; the real call log above.
- Resolved: the overlay and its two-second timer in `app/web/src/pages/playground/Waiting.tsx` (`CoveredButton`).
- Open: nothing.
