# 32.5 What goes wrong in real frameworks

- **Type:** concept
- **Code:** `review.spec.ts`, `customers-page.ts`, `components/filters.ts`, `components/customers-table.ts`, `components/pagination.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

Three of the five failure patterns, with the fix in code. God page object: `customers-page.ts` is the split
version, a page that holds three components (`Filters`, `CustomersTable`, `Pagination`), each owning its own
locators, composed rather than inherited from a base page. Scattered assertions: the components only find and act;
the checks ("Page 1 of 1" after searching, the Avery Abbot row) are in the test. Shared state: `beforeEach` makes a
fresh workspace for every test. Fixed sleep: Orderly's waiting page has "Appears after 1 to 4 seconds", a random
delay; the test waits for "The courier has arrived" with a web-first assertion instead of a clock.

## Commands on camera

```sh
npx playwright test course/lessons/32-05-what-goes-wrong-in-real-frameworks --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on a private port with the same seed, one worker, chromium):

```text
Running 2 tests using 1 worker

  ✓  1 [chromium] › …/review.spec.ts:14:1 › search narrows the list to one page (971ms)
  ✓  2 [chromium] › …/review.spec.ts:31:1 › the courier arrives (4.5s)

  2 passed (5.8s)
```

## Deliberate failure

The sleep, shown as an edit and never committed. Old text:

```ts
  await expect(box.getByText('The courier has arrived'))
    .toBeVisible();
```

New text:

```ts
  await new Promise((done) => setTimeout(done, 2000));
  const arrived = box.getByText('The courier has arrived');
  expect(await arrived.isVisible()).toBe(true);
```

Real result on 2026-12-13 with `--grep courier --repeat-each 6`: four passed, two failed, and every run took the
full two seconds even when the courier came sooner:

```text
  ✓  1 … › the courier arrives (2.1s)
  ✘  2 … › the courier arrives (2.2s)
  ✓  3 … › the courier arrives (2.1s)
  ✓  4 … › the courier arrives (2.1s)
  ✘  5 … › the courier arrives (2.2s)
  ✓  6 … › the courier arrives (2.1s)

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false

  2 failed
  4 passed (14.6s)
```

## VERIFY

- Resolved: the random 1 to 4 second delay (`app/web/src/pages/playground/Waiting.tsx`, `AppearsLater`).
- Resolved: `page.waitForTimeout` is discouraged in the Page API docs
  (https://playwright.dev/docs/api/class-page); web-first assertions retry
  (https://playwright.dev/docs/test-assertions).
- Resolved: the customers page's "Customer filters" search form, "Customers" table and "Pagination" navigation
  with "Page N of M" (`app/web/src/pages/Customers.tsx`); the seed has more than one page of customers.
- Open: the inheritance chain is described in the narration only; this lesson has no base class to show.
