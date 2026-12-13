# Best practices

Each rule has a bad and a good example. The good one is copied
from a real file in the framework.

## 1. Locators live in page objects

Bad: a spec that calls `page.getByLabel('Search customers')`.

Good: the spec asks the page object, from
`course/lessons/35-02-architecture-rules-as-lint-no-locators-in-tests-no-sleeps-no-bare-page-in-flows/customers.spec.ts`:

```ts
await findCustomers(customers, 'Driftwood');
```

## 2. Await every Playwright call

Bad: `page.getByLabel('Search customers').fill(query);` with no
`await`. It can pass by luck.

Good, from
`course/lessons/35-01-type-check-and-lint-tsc-noemit-and-eslint/customer-search.spec.ts`:

```ts
await page.getByLabel('Search customers').fill(query);
```

## 3. Wait for a state, never for a time

Bad: a fixed sleep before checking the table.

Good: a web-first assertion that retries until it holds:

```ts
await expect(customers.rowCount).toHaveText(
  'Showing 1 to 4 of 4 customers',
);
```

## 4. Every test makes its own data

Good: each test starts with `createWorkspace(request)` from
`course/lessons/_shared/workspace.ts`, so no two tests share a customer.
