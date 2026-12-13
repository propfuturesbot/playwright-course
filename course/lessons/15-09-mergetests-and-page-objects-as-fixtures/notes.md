# 15.9 `mergeTests` and page objects as fixtures

- **Type:** demo
- **Code:** `customers-page.ts`, `orders-page.ts`, `ui-fixtures.ts`, `data-fixtures.ts`, `fixtures.ts`, `merged.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Two small fixture modules instead of one giant file: `ui-fixtures.ts` hands out page objects (`CustomersPage`,
`OrdersPage`), built per test and only when a test asks for them, and `data-fixtures.ts` hands out a fresh Orderly
workspace and deletes it afterwards. `fixtures.ts` joins them with `mergeTests(uiTest, dataTest)`, and the spec
asks for one fixture from each module. The page object assigns its locators inside the constructor; the
deliberate failure shows the older field-initializer style breaking on Playwright 1.65 and later.

## Commands on camera

```sh
npx playwright test merged.spec.ts
```

Real result on 2026-12-12:

```text
Running 1 test using 1 worker

  ✓  1 [chromium] › …/merged.spec.ts:4:1 › search my customers, then open orders (992ms)

  1 passed (1.8s)
```

## Deliberate failure

"The old page object style". Replace the class body of `customers-page.ts` (do not commit it). Old text (the
constructor):

```ts
  readonly page: Page;
  readonly search: Locator;
  readonly names: Locator;

  constructor(page: Page) {
    // Locators are assigned here, after page is set.
    this.page = page;
    this.search = page.getByRole('searchbox', {
      name: 'Search customers',
    });
    this.names = page
      .getByRole('table', { name: 'Customers' })
      .getByRole('rowheader');
  }
```

New text (field initializers that read a parameter property):

```ts
  readonly search: Locator = this.page.getByRole('searchbox', {
    name: 'Search customers',
  });
  readonly names: Locator = this.page
    .getByRole('table', { name: 'Customers' })
    .getByRole('rowheader');

  constructor(readonly page: Page) {}
```

Real output of `npx playwright test merged.spec.ts` on 2026-12-12 (paths shortened):

```text
  ✘  1 [chromium] › …/merged.spec.ts:4:1 › search my customers, then open orders (87ms)

    TypeError: Cannot read properties of undefined (reading 'getByRole')

       at …/customers-page.ts:4

      2 |
      3 | export class CustomersPage {
    > 4 |   readonly search: Locator = this.page.getByRole('searchbox', {
        |                                        ^
      5 |     name: 'Search customers',
      6 |   });
```

`npx tsc --noEmit` reports the same edit before any run:
`customers-page.ts(4,35): error TS2729: Property 'page' is used before its initialization.`

## VERIFY

- Resolved: `mergeTests(dbTest, a11yTest)` from `@playwright/test` (test-fixtures and test-assertions, research/01
  lines 362 and 535); page objects as fixtures with `base.extend` (test-fixtures line 354; pom page line 900).
- Resolved: release notes 1.65, breaking: class fields follow `useDefineForClassFields`; "A field initializer that
  reads a constructor parameter property ... now throws. Fix: initialize in the constructor or set
  `"useDefineForClassFields": false`" (research/01 line 62). The repo's tsconfig targets ES2022, so the flag is on;
  the real error is above.
- Resolved: page facts from the running app: searchbox "Search customers", table "Customers" with name row
  headers ("Avery" matches 6), heading "Orders" and link "New order" on /orders.
- Open (recording): the UML class diagram and the /customers and /orders pages in the browser.
