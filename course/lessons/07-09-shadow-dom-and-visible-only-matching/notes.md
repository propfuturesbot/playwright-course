# 7.9 Shadow DOM and visible-only matching

- **Type:** demo
- **Code:** `shadow.spec.ts`, `visible.spec.ts`, `locate-only-visible.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

- `shadow.spec.ts` on `/playground/shadow`: ordinary locators work inside an open shadow root (`getByLabel('Step')`,
  "Add to count") and inside a shadow root nested in another ("4 stars"). The closed shadow root's "Reveal code"
  button cannot be found at all (`toHaveCount(0)`).
- `visible.spec.ts` on `/playground/locators`: `getByText('Apply coupon', { exact: true })` finds two buttons, one of
  them in a hidden container; `.visible()` picks the visible one. A role locator finds only one, because role
  locators skip hidden elements already.
- `locate-only-visible.spec.ts`: the 1.66 option `locateOnlyVisible: true`, set with `test.use`, makes the same text
  locator find one element.

## Commands on camera

```sh
npx playwright test shadow.spec.ts
npx playwright test visible.spec.ts
npx playwright test locate-only-visible.spec.ts
```

Real results on 2026-12-10: `3 passed`, `2 passed`, `1 passed`.

## Deliberate failure

None.

## VERIFY

- Resolved: shadow DOM rules from the locators guide: locators pierce open shadow roots; "Locating by XPath does not
  pierce shadow roots" and closed-mode shadow roots are not supported. The page structure is in
  `app/web/src/elements.ts` (`orderly-counter` open, `orderly-review` containing `orderly-rating`, `orderly-vault`
  closed).
- Resolved: `locator.visible()` (1.63, "Returns a locator that matches only visible elements") and the guide's note
  "It's usually better to find a more reliable way to uniquely identify the element". `getByRole` skipping hidden
  elements: `includeHidden` on the `getByRole` API page, "By default, only non-hidden elements, as defined by ARIA,
  are matched".
- Resolved by real run only: `locateOnlyVisible` works in 1.66.0 with `test.use` (1 passed). Its description here
  comes from the 1.66 GitHub release digest in `research/01-playwright-docs.md` and the doc comment in the installed
  `playwright/types/test.d.ts`.
- Open (outline VERIFY): playwright.dev's TestOptions page still had no `locateOnlyVisible` entry on 2026-12-10.
  Re-read the docs for 1.66 before filming, including the rules for `first()`, `last()`, `nth()` and "an explicit
  visibility filter always has priority".
