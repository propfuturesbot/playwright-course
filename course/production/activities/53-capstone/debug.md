# Debugging session 53: Before you file the defect

## The situation

This is a P1 check from the capstone plan, row 1 (orders). It is red on Orderly's normal build, every run. A
draft defect is ready: "D1: placing an order fails". Before it goes to a developer, you must be sure the app is
wrong and not the test, because a defect report must let a developer reproduce the problem.

## Your task

Triage the failure: app bug or test bug? Use the error, the page snapshot in the report (`error-context.md`) or
the trace, and your test plan. Then fix the test or keep the defect. Run it:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=<your port> npx playwright test -c course/production/activities 53-capstone/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own answer.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// Capstone, plan row 1 (orders, P1). Red on the normal build.
// Draft defect: "D1: placing an order fails". File it?
test('a placed order shows its number @p1', async ({ page }) => {
  const res = await page.request.post('/api/test/workspaces');
  const { email, password } = (await res.json()).users.viewer;
  await page.request.post('/api/auth/login', { data: { email, password } });
  await page.goto('/orders/new');
  await page.getByRole('combobox', { name: 'Customer' }).fill('Avery');
  await page.getByRole('option', { name: 'Avery Abbot' }).click();
  await page
    .getByRole('group', { name: 'Line 1' })
    .getByRole('combobox', { name: 'Product' })
    .selectOption({ label: 'Notebook A5 ($4.50)' });

  await page.getByRole('button', { name: 'Place order' }).click();
  await page
    .getByRole('dialog', { name: 'Place order?' })
    .getByRole('button', { name: 'Place order' })
    .click();

  await expect(
    page.getByRole('heading', { name: 'Order ORD-1041' }),
  ).toBeVisible();
});
```

## Hints

1. The heading never appears. Open the page snapshot in the error context: what is on the order form after the
   confirm click?
2. Read the plan rows in `course/lessons/53-01-the-brief-and-your-test-plan/test-plan.md`. Is any row about who
   may create an order?
3. Look at which of the three workspace users the test signs in as.

## Questions

1. Is this an app bug or a test bug? What evidence settles it?
2. What would have happened if you had filed "D1: placing an order fails"?
3. The behaviour you saw is itself worth a check. Which plan row does it belong to, and at which layer?

## Solution

The test signs in as the viewer. A viewer may not create orders, so the app refuses the order and shows "You do not
have permission to do that." on the form. Sign in as a user who may place orders:

```ts
  const { email, password } = (await res.json()).users.manager;
```

Plan row 2 (roles, P1) says a viewer cannot create an order, and its first check expects `POST /api/orders` to
answer 403 for a viewer (Lecture 53.1). So the app did what the plan says; the test used the wrong role. After the
fix, a fresh workspace's next order is ORD-1041, which is why the heading can be named exactly (Lecture 51.1).
A defect report needs steps a developer can follow, expected and actual (Lecture 53.3); "placing an order fails"
with a viewer in the steps would have been closed as not a bug.

## Answers to the questions

1. A test bug. The page snapshot shows `alert: You do not have permission to do that.` on the "New order" form, and
   the test signs in with `users.viewer`. Plan row 2 says a viewer cannot create an order (Lecture 53.1). With
   `users.manager` the same steps pass.
2. A developer following the steps as a viewer would see the permission message, which is the intended
   behaviour, and close the report. Wrong defects cost trust in the real ones, such as the order total that ignores
   the quantity on the buggy build (Lectures 53.2, 53.3).
3. Row 2, roles, at the API layer: a viewer's `POST /api/orders` gets 403. That is the first check for row 2 in
   `plan.spec.ts` (Lecture 53.1).

## Verified runs

Run on 2026-12-13, Playwright 1.66.0, chromium, local Orderly (normal build, in-memory database, seed 2026-01-15)
on port 4258.

`broken.spec.ts`, tail of the error:

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('heading', { name: 'Order ORD-1041' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toBeVisible" getByRole('heading', { name: 'Order ORD-1041' }) with timeout 5000ms
      - waiting for getByRole('heading', { name: 'Order ORD-1041' })

  1 failed
```

The page snapshot in `error-context.md` of the same run shows `heading "New order" [level=1]` and
`alert: You do not have permission to do that.`

`fixed.spec.ts` with `--repeat-each=3`:

```text
  3 passed (1.6s)
```
