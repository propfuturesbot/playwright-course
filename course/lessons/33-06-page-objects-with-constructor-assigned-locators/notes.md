# 33.6 Page objects with constructor-assigned locators

- **Type:** demo
- **Code:** `pages/customers-page.ts`, `components/table.ts`, `components/form.ts`, `customers-page.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`CustomersPage` composes two components (the customers `TableComponent` and a `FormComponent` on the
"Customer filters" search form) and two page-level locators (the heading and the "New customer" link). Every
locator is assigned inside the constructor. Since 1.65 Playwright follows `useDefineForClassFields` (on for our
`ES2022` target), so a field initializer that reads a constructor parameter property runs before that property is
set and throws; the deliberate failure shows the real error. The constructor version is what the POM docs page does.

## Commands on camera

```sh
npx playwright test customers-page.spec.ts
```

Real result on 2026-12-12 (through `course/tools/verify-lesson.py`, chromium, fresh Orderly):

```text
Running 2 tests using 2 workers

  ✓  2 [chromium] › …/customers-page.spec.ts:26:1 › open the new customer form (237ms)
  ✓  1 [chromium] › …/customers-page.spec.ts:11:1 › search the customers through the page object (1.0s)

  2 passed (1.9s)
```

## Deliberate failure

The field-initializer version, shown on screen and never committed. It was run on 2026-12-12 as a temporary
spec in this folder (then deleted):

```ts
class CustomersPage {
  readonly heading = this.page.getByRole('heading', {
    name: 'Customers',
  });

  constructor(private readonly page: Page) {}
}

test('field initializer', async ({ page }) => {
  const customers = new CustomersPage(page);
  await expect(customers.heading).toBeHidden();
});
```

Real output (paths shortened):

```text
  ✘  1 [chromium] › …/zz-broken-tmp.spec.ts:12:1 › field initializer (45ms)

    TypeError: Cannot read properties of undefined (reading 'getByRole')

      3 |
      4 | class CustomersPage {
    > 5 |   readonly heading = this.page.getByRole('heading', {
        |                                ^
      6 |     name: 'Customers',
      7 |   });
```

The initializer runs before the parameter property `page` is assigned, so `this.page` is `undefined`.

## VERIFY

- Resolved: the 1.65 breaking change ("A field initializer that reads a constructor parameter property ... now
  throws. Fix: initialize in the constructor or set `useDefineForClassFields: false`") and the TypeScript page's
  class-fields part are in research/01 (release notes 1.65, TypeScript). The repo's `tsconfig.json` has
  `"target": "ES2022"`, so the flag is on.
- Resolved, from `app/web/src/pages/Customers.tsx`: heading "Customers" (h1), link "New customer", the filters form
  has `role="search"` and is named "Customer filters", its search field is labelled "Search customers" (results
  are written to the URL 300 ms after typing stops, so the test waits with web-first assertions).
- Resolved: `components/table.ts` and `components/form.ts` are the files of 33.4, unchanged.
- Open: the UML class diagram is drawn from `pages/customers-page.ts` at recording time.
