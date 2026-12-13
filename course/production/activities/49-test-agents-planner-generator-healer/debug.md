# Debugging session 49: The healer made it green

## The situation

The night run against a broken release went red on "an order for 3 notebooks keeps its total". The healer agent
patched the test, the run went green, and the patch was merged without review. Today the release is fixed, and
the same test is red on the normal build, with no change to the test since the healer's patch.

## Your task

Find out why a test that the healer "fixed" fails on a working build, decide which side was wrong, and repair
the test so it guards the order total again. Run it:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=<your port> npx playwright test -c course/production/activities 49-test-agents-planner-generator-healer/debug/broken.spec.ts
```

Do not look at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// Healed by the healer agent after the night run went red.
// Healer note: "Updated the expected total to match the app."
test('an order for 3 notebooks keeps its total', async ({ page }) => {
  const res = await page.request.post('/api/test/workspaces');
  const { email, password } = (await res.json()).users.manager;
  await page.request.post('/api/auth/login', { data: { email, password } });
  await page.goto('/orders/new');
  await page.getByRole('combobox', { name: 'Customer' }).fill('Avery');
  await page.getByRole('option', { name: 'Avery Abbot' }).click();
  const line = page.getByRole('group', { name: 'Line 1' });
  await line
    .getByRole('combobox', { name: 'Product' })
    .selectOption({ label: 'Notebook A5 ($4.50)' });
  await line.getByLabel('Quantity').fill('3');

  await page.getByRole('button', { name: 'Place order' }).click();
  await page
    .getByRole('dialog', { name: 'Place order?' })
    .getByRole('button', { name: 'Place order' })
    .click();

  await expect(page.getByRole('heading', { name: /^Order ORD-\d+$/ }))
    .toBeVisible();
  await expect(page.getByTestId('order-total')).toHaveText('$4.50');
});
```

## Hints

1. Read the error's Expected and Received lines, then read the two comment lines at the top of the file.
2. Work out the right total by hand: what does one Notebook A5 cost, and how many are on the order?
3. The healer's card (written by `init-agents`) tells it to "do the most reasonable thing possible to pass the
   test". Which line in this file looks like it was changed to pass, not to be right?

## Questions

1. Was the healer's patch a test fix or a hidden defect? What evidence in the run tells you?
2. What should the healer have produced instead, and what should the person reviewing its diff have done?
3. Which kinds of healer change can you accept quickly, and which need evidence before you merge them?

## Solution

The healer bent the assertion to the bug. Restore the real expectation, and check the form total before the order
is placed so the test proves where the number comes from:

```ts
  await line.getByLabel('Quantity').fill('3');
  const total = page.getByTestId('order-total');
  await expect(total).toHaveText('$13.50');
  // ... place the order and confirm it ...
  await expect(total).toHaveText('$13.50');
```

Three Notebook A5 at $4.50 is $13.50. On the night of the bad release the app showed $4.50, which is one unit: the
total ignored the quantity. The healer's task is to get a failing test to pass, so it changed `$13.50` to `$4.50`
and the test turned green over a real regression (Lecture 49.5). The acceptable healer patches are the ones like
the stale "Submit order" locator renamed to "Place order": the test was out of date and the app was right
(Lecture 49.5). When the test is right and the app is wrong, the healer card says to mark the test `test.fixme()`
with a comment (Lecture 49.1), and even that skip must be read by a person, because it hides the failure from the
run. A person reads every healer change: a renamed locator is fine, a changed expected value, a stretched timeout
or a new skip over a real bug is not (Lecture 49.5).

## Answers to the questions

1. A hidden defect. `$4.50` is the price of one notebook, while the test orders three; on the working build the
   saved order shows `$13.50`, and the error shows exactly that (Received "$13.50"). The healed test went green
   on the broken release and red on the fixed one, so it was asserting the bug.
2. It should have left the test red or marked it `test.fixme()` with a comment that the total ignores the
   quantity (Lecture 49.1, 49.5). The reviewer should have rejected the changed expected value, kept the test
   red and filed a defect for the order total.
3. Quick: a locator renamed to the name the app shows today, when the app's behaviour is right (Lecture 49.5).
   Needs evidence: a changed expected value, a longer timeout, a new `test.fixme()` or a removed assertion, because
   each can make a real bug pass (Lecture 49.5).

## Verified runs

Run on 2026-12-13, Playwright 1.66.0, chromium, local Orderly (in-memory database, seed 2026-01-15) on port 4258.

`broken.spec.ts` (normal build), tail of the error:

```text
    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByTestId('order-total')
    Expected: "$4.50"
    Received: "$13.50"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveText" getByTestId('order-total') with timeout 5000ms
      - waiting for getByTestId('order-total')
        14 × locator resolved to <dd data-testid="order-total">$13.50</dd>
           - unexpected value "$13.50"

  1 failed
```

The same healed file passed on Orderly's buggy build (header `x-orderly-build: buggy`, scratch config): `1 passed`.
That is how the healer's patch looked green on the night.

`fixed.spec.ts` with `--repeat-each=3`:

```text
  3 passed (1.7s)
```
