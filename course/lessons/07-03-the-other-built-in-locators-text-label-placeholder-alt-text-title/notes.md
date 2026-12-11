# 7.3 The other built-in locators: text, label, placeholder, alt text, title

- **Type:** demo
- **Code:** `built-in-locators.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

All five on the public Playground page `/playground/locators`, section "One of each locator": `getByLabel('Promo
code')` for a labelled field, `getByPlaceholder('Search the catalog')` for the field that has no label, `getByAltText`
for the floor plan image, `getByTitle('Stock keeping unit')` for the "SKU" text, and `getByText` three ways: a
string in the wrong case (`'nothing VIEWED'` still matches "Nothing viewed"), `exact: true`, and a regular
expression for the cart counter.

## Commands on camera

```sh
npx playwright test built-in-locators.spec.ts
npx playwright test built-in-locators.spec.ts --ui
```

Real result of the first command on 2026-12-10: `3 passed`.

## Deliberate failure

None.

## VERIFY

- Resolved: labels, placeholder, alt text, title and texts from the running app on 2026-12-10 (accessibility
  snapshot plus `app/web/src/pages/playground/Locators.tsx`): field "Promo code", placeholder "Search the catalog",
  image "Warehouse floor plan", `title="Stock keeping unit"` on "SKU", result texts "Nothing viewed" and
  "Cart: 0 items".
- Resolved: `exact` is "case-sensitive and whole-string. Default to false" (API reference, `getByText` option);
  "Matching by text always normalizes whitespace, even with exact match" (locators guide). The case-insensitive
  match of `'nothing VIEWED'` is also shown by the real run.
- Resolved: which locator for what (text for non-interactive elements, `getByLabel` for form fields,
  `getByPlaceholder` when there is no label) is from the locators guide as summarised in
  `research/01-playwright-docs.md`.
- Open: the outline names the customer form and an avatar preview. Orderly has no avatar image and no
  placeholder-only field outside the Playground, so the Playground page is used.
