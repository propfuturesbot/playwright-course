# Debugging session 12: A timeout with no line number

## The situation

A teammate cleaned up a codegen draft of the Orderly order form and added one step by hand: "check that the
quantity cannot go below 1". The test now fails every time after 30 seconds with only "Test timeout of 30000ms
exceeded.": no failing line, no call log. Your job is to find the step with the tools from this section, not by
guessing.

## Your task

First run the test as it is and read the error. Then run it again with Playwright's API log and find the step that
never finishes. Fix the test so it checks what the teammate meant. From the repository root:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4252 npx playwright test -c course/production/activities 12-the-tools-codegen-ui-mode-inspector-vs-code/debug/broken.spec.ts
DEBUG=pw:api ORDERLY_PORT=4252 npx playwright test -c course/production/activities 12-the-tools-codegen-ui-mode-inspector-vs-code/debug/broken.spec.ts
```

On Windows PowerShell, set the variable first: `$env:DEBUG="pw:api"`. If you prefer to watch it, add `--ui` or
`--debug` to the first command (both need a person at the screen). Use any free port for `ORDERLY_PORT`. Do not look
at `fixed.spec.ts` until you have your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

// A codegen draft, cleaned up, plus one step added by hand:
// "check that the quantity cannot go below 1".
test('the quantity cannot go below 1', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/orders/new');

  await page
    .getByRole('combobox', { name: 'Product' })
    .selectOption('Standing desk ($429.00)');
  await page.getByRole('button', { name: 'Decrease' }).click();

  await expect(
    page.getByRole('spinbutton', { name: 'Quantity' }),
  ).toHaveValue('1');
  await expect(page.getByTestId('order-total')).toHaveText('$429.00');
});
```

## Hints

1. In the `DEBUG=pw:api` output, find the last `=> ... started` line that has no matching `<= ... succeeded` line.
2. Read what the locator resolved to on that step. Which attribute does the element carry?
3. Lecture 12.3 uses the Pick Locator field on exactly this button at a quantity of 1. What does the highlight show?

## Questions

1. Which step hangs, and what does the log say on every retry?
2. Why does the first run print no failing line and no call log?
3. The teammate wanted to check "the quantity cannot go below 1". Which assertion says that directly?

## Solution

Do not click a disabled button; assert that it is disabled:

```ts
  // A user cannot press a disabled button, so the test asserts
  // that it is disabled instead of clicking it.
  await expect(
    page.getByRole('button', { name: 'Decrease' }),
  ).toBeDisabled();
```

Why: the `DEBUG=pw:api` log prints Playwright's own log of every API call, what it waited for and what the locator
resolved to (Lecture 12.5). It shows the click resolving to `<button disabled ... aria-label="Decrease">` and then
`element is not enabled` again and again. On a quantity of 1 the "Decrease" button is disabled (Lecture 12.3), and a
click waits for the element to be enabled before it clicks. The test runner has no default action timeout, so the
click waits until the 30 second test timeout (Lecture 9.2).

## Answers to the questions

1. `locator.click` on `getByRole('button', { name: 'Decrease' })`. Every retry logs `waiting for element to be
   visible, enabled and stable` and then `element is not enabled` (Lecture 12.5).
2. The test as a whole ran out of time while the click was still waiting, so the run reports the test timeout. The
   API log (Lecture 12.5), the Inspector with `--debug` (Lecture 12.3) or the trace show which step was waiting.
   The `error-context.md` page snapshot from this run also lists `button "Decrease" [disabled]`.
3. `await expect(page.getByRole('button', { name: 'Decrease' })).toBeDisabled();` together with the existing
   `toHaveValue('1')` on "Quantity".

## Verified runs

Run on 2026-12-13 with Playwright 1.66.0, `ORDERLY_PORT=4252`.

Broken, plain run (30.0 s), the whole error:

```text
  ✘  1 …/12-the-tools-codegen-ui-mode-inspector-vs-code/debug/broken.spec.ts:5:1 › the quantity cannot go below 1 (30.0s)

    Test timeout of 30000ms exceeded.
```

Broken, with `DEBUG=pw:api` (excerpt, from the product choice to the first retry; it repeats until the timeout):

```text
pw:api => locator.selectOption started +1ms
pw:api waiting for getByRole('combobox', { name: 'Product' }) +3ms
pw:api   locator resolved to <select id="line-1-product">…</select> +13ms
pw:api attempting select option action +1ms
pw:api   waiting for element to be visible and enabled +2ms
pw:api   selected specified option(s) +2ms
pw:api <= locator.selectOption succeeded +1ms
pw:api => locator.click started +1ms
pw:api waiting for getByRole('button', { name: 'Decrease' }) +1ms
pw:api   locator resolved to <button disabled type="button" class="icon-button" aria-label="Decrease">…</button> +1ms
pw:api attempting click action +0ms
pw:api   waiting for element to be visible, enabled and stable +1ms
pw:api   element is not enabled +27ms
pw:api retrying click action +0ms
```

Fixed, with `--repeat-each=3`:

```text
  3 passed (1.4s)
```
