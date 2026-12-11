# 7.11 Picking locators with the tools

- **Type:** demo
- **Code:** `picked.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Two locators as the generator picked them on the customers page, and what we do with them. "Export CSV" comes back as
`getByRole('button', { name: 'Export CSV' })` and is kept. A click on the company cell "Copperline Works" comes back
as `getByRole('cell', { name: 'Copperline Works' }).first()`: two rows have that company, and `first()` hides it.
The edited version names the row with `filter({ hasText })`.

## Commands on camera

```sh
npx playwright codegen http://localhost:4100/login
npx playwright test picked.spec.ts --ui
npx playwright test picked.spec.ts
```

Real result of the last command on 2026-12-10: `2 passed`. The first two are interactive and were not run here.

## Deliberate failure

None.

## VERIFY

- Resolved: the two picked locators in the comments come from a real run of `page.pickLocator()` (1.59 API) against
  the running app on 2026-12-10, with the pointer clicked on each element: `getByRole('button', { name: 'Export CSV'
  })`, `getByRole('cell', { name: 'Copperline Works' }).first()`, and for the email cell of Blake Birch
  `getByRole('cell', { name: 'blake.birch@example.test' })`.
- Resolved: the generator "prioritizes role, text and test id locators" and the tip "generate a locator, then edit
  it" are from the codegen and locators guides (`research/01-playwright-docs.md`).
- Open: codegen's 'Pick Locator' button, UI mode's locator picker and VS Code's `Pick locator` were not opened (they
  need a person at the screen). Before filming, check that each gives the same two locators as `pickLocator()` did;
  if not, update the comments in `picked.spec.ts` from the tool on screen.
- Open: codegen starts at `/login`; sign in with the public demo account on camera.
