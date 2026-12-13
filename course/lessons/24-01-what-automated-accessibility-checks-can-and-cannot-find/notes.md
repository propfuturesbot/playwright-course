# 24.1 What automated accessibility checks can and cannot find

- **Type:** concept
- **Code:** `what-a-machine-sees.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

What a machine can and cannot check, with Playwright's own accessibility tree (no extra package: `@axe-core/playwright`
is not installed, see 24.2). The first test reads the ARIA snapshot of every button in Orderly's order form and
expects each to have an accessible name. The second sets a tiny page with an icon-only button and shows its
snapshot has no name: the kind of problem a machine finds every time. The third records the order of the form's
controls with `toMatchAriaSnapshot`: the machine can say what comes in which order, not whether that order makes
sense to a person.

## Commands on camera

```sh
npx playwright test course/lessons/24-01-what-automated-accessibility-checks-can-and-cannot-find --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, the shared Orderly on port 4100):

```text
Running 3 tests using 1 worker

- button "Decrease" [disabled]
- button "Increase"
- button "Remove line"
- button "Add line"
- button "Open calendar"
- button "Place order"
- button "Save draft"
  ✓  1 [chromium] › …/what-a-machine-sees.spec.ts:8:1 › every button on the order form has a name (169ms)
- button:
  - img
  ✓  2 [chromium] › …/what-a-machine-sees.spec.ts:25:1 › a button with only an icon has no name (42ms)
  ✓  3 [chromium] › …/what-a-machine-sees.spec.ts:38:1 › the order is recorded, not judged (131ms)

  3 passed (1.1s)
```

## Deliberate failure

None on camera. Checked off camera on a temporary copy: swapping the lines `- button "Place order"` and
`- button "Save draft"` in the template fails with `expect(locator).toMatchAriaSnapshot(expected) failed`, so the
snapshot really checks the order.

## VERIFY

- Resolved: the docs' note that automated tests catch only some problems and must be combined with manual
  assessment and inclusive user testing (playwright.dev/docs/accessibility-testing); `locator.ariaSnapshot()`
  and `toMatchAriaSnapshot` (playwright.dev/docs/aria-snapshots); the order form's roles and names from a real
  snapshot of `/orders/new`.
- Open: an axe scan needs `@axe-core/playwright` and Orderly's planned clean and problem pages (24.2).
- Resolved (2026-12-13): the first test waits for "Place order" before it lists the form's buttons; on a
  fresh run `all()` once found 0 buttons because it does not wait.
