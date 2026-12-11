# 6.7 `test.describe` and hooks: first look

- **Type:** demo
- **Code:** `customers-before.spec.ts`, `customers-after.spec.ts`, `before-all.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

- `customers-before.spec.ts`: two Orderly tests that both repeat the same five sign-in lines.
- `customers-after.spec.ts`: the same two tests inside `test.describe('Customers', ...)`, with the five lines moved
  to `test.beforeEach`. The group title appears in the terminal and in the report: `Customers › shows a seeded
  customer`.
- `before-all.spec.ts`: `test.beforeAll` next to `test.beforeEach`, each printing one line, to show that
  `beforeAll` runs once per worker and not once per file.

## Commands on camera

```sh
npx playwright test customers-before.spec.ts
npx playwright test customers-after.spec.ts
npx playwright test before-all.spec.ts
npx playwright test before-all.spec.ts --workers=1
```

Real results on 2026-12-10: `2 passed` for each.

- `before-all.spec.ts` as is: `Running 2 tests using 2 workers`, and the `beforeAll` line is printed twice. The
  config has `fullyParallel: true`, so the two tests went to two workers, and each worker ran `beforeAll`.
- With `--workers=1`: `Running 2 tests using 1 worker`, the `beforeAll` line once, the `beforeEach` line twice.

## Deliberate failure

Edit `before-all.spec.ts` (do not commit it), then run `npx playwright test before-all.spec.ts --workers=1`:

- old text: `await expect(page).toHaveTitle('Sign in · Orderly');`
- new text: `await expect(page).toHaveTitle('Sign up · Orderly');`

Real output of that edit on 2026-12-10, run on a temporary copy. Even with one worker, the `beforeAll` line is
printed twice: after the failure the runner starts a new worker, and `beforeAll` runs again there.

```text
Running 2 tests using 1 worker

beforeAll: runs once in each worker
beforeEach: runs before every test
  ✘  1 [chromium] › … › beforeAll: once per worker › the page has a title (5.1s)
beforeAll: runs once in each worker
beforeEach: runs before every test
  ✓  2 [chromium] › … › beforeAll: once per worker › the page has a heading (80ms)

    Error: expect(page).toHaveTitle(expected) failed

    Expected: "Sign up · Orderly"
    Received: "Sign in · Orderly"
    Timeout:  5000ms
```

The `…` stands for the file path, which was the temporary copy's.

## VERIFY

- Resolved: "`beforeAll` runs once per worker, and again in a new worker after a failure" is backed by the three
  real runs above.
- Resolved: labels and names come from the built app: search box labelled "Search customers", customers
  "Imani Abbot" and "Avery Calloway" in the seed. Searching "Abbot" left 5 customers on 2026-12-10.
- Open: how the group title looks in the HTML report was not looked at here (it needs a person at the browser).
