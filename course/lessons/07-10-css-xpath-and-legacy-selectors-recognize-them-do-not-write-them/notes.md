# 7.10 CSS, XPath and legacy selectors: recognize them, do not write them

- **Type:** demo
- **Code:** `legacy.spec.ts`, `rewritten.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`legacy.spec.ts` is an "inherited" spec that passes but uses only discouraged forms: a CSS chain that follows the
page structure, an XPath, the legacy `text=` locator, `:has-text()` with `>>` chaining, `:nth-match()` and the
deprecated layout selector `:near()`. `rewritten.spec.ts` does the same six steps with `getByRole`, `getByText`,
`filter` and chaining, and keeps one short CSS attribute locator as the last resort (a box with no role, no label and
no `data-testid`).

## Commands on camera

```sh
npx playwright test legacy.spec.ts rewritten.spec.ts
```

Real result on 2026-12-10: `1 passed` for each file.

## Deliberate failure

None committed. The outline's "small markup change breaks only the legacy one" needs a switch in the app that does not
exist (see VERIFY).

## VERIFY

- Resolved: every legacy form is on the "Other locators" page: CSS and XPath (warnings), `text=` (legacy text
  locator, warning), `>>` chaining (warning), `:has-text()`, `:nth-match()` (one-based), layout pseudo-classes
  (`:right-of()`, `:left-of()`, `:above()`, `:below()`, `:near()`, "deprecated and may be removed"). `_react`,
  `_vue` and `:light` were removed in 1.58 (release notes digest).
- Resolved: the layout selector was chosen by a real probe on 2026-12-10: `button:below(:text("Team plan"))` matched
  both "Choose plan" buttons (strict mode violation), `button:right-of(:text("Basic plan"))` matched 5 buttons,
  `button:near(:text("Team plan"))` matched exactly one. The outline names `:right-of()`; it is not usable on this
  page.
- Resolved: the CSS chain uses `#billing-title` and `.button-row` from `app/web/src/pages/playground/Locators.tsx`.
- Open (outline VERIFY): Orderly has no switch that changes markup, so "both green, then a markup change breaks only
  the legacy one" cannot be filmed yet. Needs an app change (for example a `?layout=` switch on the Playground page).
