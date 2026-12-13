# 32.4 Page objects, component objects, tasks and helper functions: honest trade-offs

- **Type:** concept
- **Code:** `four-shapes.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

One task, "find Avery Calloway's row on Orderly's customers page", written in four shapes in one file: a helper
function (`findRow`), a component object (`CustomersTable`, every locator from the table's own root), a page
object (`CustomersPage`, which owns the search box and builds its table from the component), and a
Screenplay-style task (`FindCustomer`, a named step with `performAs`). All three tests sign in to a fresh workspace
and find the same row; the seeded customer works at Granite Peak Tools.

## Commands on camera

```sh
npx playwright test course/lessons/32-04-page-objects-component-objects-tasks-and-helper-functions-honest-trade-offs --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
  ✓  1 [chromium] › …/four-shapes.spec.ts:53:1 › 1. a helper function (141ms)
  ✓  2 [chromium] › …/four-shapes.spec.ts:58:1 › 2 and 3. a page object with a table component (150ms)
performed: find Avery Calloway
  ✓  3 [chromium] › …/four-shapes.spec.ts:66:1 › 4. a task (147ms)
  3 passed
```

## Deliberate failure

None.

## VERIFY

- Resolved: page objects per https://playwright.dev/docs/pom; the search box label "Search customers" and the
  table on `/customers` from `app/web/src/pages/Customers.tsx`; seed customer Avery Calloway, Granite Peak Tools.
- Open: the task shape is a minimal sketch of the Screenplay idea, not a Screenplay library.
