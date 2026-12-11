# 7.2 `getByRole` first, and why

- **Type:** demo
- **Code:** `get-by-role.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The first test signs in to Orderly with role locators only: two `textbox` fields (a password field has the role
`textbox` too), the `button` "Sign in", the `heading` "Dashboard", the `link` "Customers". The second test shows the
three ways to give `name`: a plain string (case-insensitive, part of the name is enough: `'place order'` finds
"Place order"), `exact: true` (whole name, same case), and a regular expression (`/^save draft$/i`) on the order form.

## Commands on camera

```sh
npx playwright test get-by-role.spec.ts
npx playwright test get-by-role.spec.ts --ui
```

Real result of the first command on 2026-12-10: `2 passed`. UI mode (hovering an action to see the highlighted
element) is interactive and was not run here.

## Deliberate failure

None.

## VERIFY

- Resolved: roles and names from accessibility snapshots of the running app on 2026-12-10: on `/login` textbox
  "Email", textbox "Password", button "Sign in" (disabled until both fields are filled); on `/orders/new` button
  "Place order", button "Save draft", link "Cancel".
- Resolved: `name` matching rules are from the `page.getByRole()` API page on playwright.dev: "By default, matching
  is case-insensitive and searches for a substring"; `exact` means "case-sensitive and whole-string. Defaults to
  false." Role locators first: the locators guide says "We recommend prioritizing role locators to locate elements."
- Resolved: the 1.65 change for interview question 3 (unrendered text, for example unslotted or inside a closed
  `<details>`, no longer counts in accessible names) is in the 1.65 release notes digest in
  `research/01-playwright-docs.md`. Not demonstrated in code: Orderly has no such element.
- Open: the UI mode hover highlight needs a person at the screen.
