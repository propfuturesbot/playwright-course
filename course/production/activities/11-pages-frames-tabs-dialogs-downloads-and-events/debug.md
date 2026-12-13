# Debugging session 11: The invoice that is not on the page

## The situation

The test opens order ORD-1022, clicks "Open invoice" and checks the invoice title and its total of $258.00. In a
headed run you can see the invoice open, with the right total. The test still fails every time, saying the title
is "Order ORD-1022 · Orderly".

## Your task

Find out why the test looks at the wrong thing, and fix it so the assertions run against the invoice. Run it from
the repository root:

```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=4252 npx playwright test -c course/production/activities 11-pages-frames-tabs-dialogs-downloads-and-events/debug/broken.spec.ts
```

Add `--headed` to watch it. Use any free port for `ORDERLY_PORT`. Do not look at `fixed.spec.ts` until you have
your own fix.

## Broken test

```ts
import { test, expect } from '@playwright/test';

test('the invoice shows the order total', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/orders/ord_022');

  await page.getByRole('link', { name: 'Open invoice' }).click();

  await expect(page).toHaveTitle('Invoice ORD-1022 · Orderly');
  await expect(page.getByTestId('invoice-total')).toHaveText('$258.00');
});
```

## Hints

1. The received title is not wrong: it is the title of a page that exists. Which page?
2. Look at the link in the browser's DevTools. Which attribute decides where it opens?
3. A new tab is a new `Page` object, and it arrives as an event. Lecture 11.1 shows which object to listen on and
   when to start listening.

## Questions

1. What does the `page` variable point at after the click?
2. Why must the wait for the new tab start before the click, and why is there no `await` on that line?
3. After your fix, is the first tab still usable? How would you prove it?

## Solution

Start waiting for the new page before the click, await it after the click, and assert on the new page:

```ts
test('the invoice shows the order total', async ({ page, context }) => {
  // ... sign in and goto as before ...

  // The link opens a new tab. Start waiting for it before the
  // click (no await yet), then await it after the click.
  const invoicePromise = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Open invoice' }).click();
  const invoice = await invoicePromise;

  await expect(invoice).toHaveTitle('Invoice ORD-1022 · Orderly');
  await expect(invoice.getByTestId('invoice-total')).toHaveText('$258.00');
});
```

Why: "Open invoice" has `target="_blank"`, so the invoice opens in a new tab. The `page` fixture keeps pointing at
the first tab, which still shows the order (Lecture 11.1). The Pages guide pattern is to start
`context.waitForEvent('page')` without `await`, click, then await it (Lecture 11.1).

## Answers to the questions

1. At the first tab, the order page "Order ORD-1022 · Orderly". The click did not replace it; it opened a second
   page in the same context (Lecture 11.1).
2. Starting first means the test cannot miss the event, whatever the timing. The lesson notes that the wrong order
   also passed 10 of 10 runs on one machine, because the event arrived after the click returned, and still teach the
   docs' order because it does not depend on that timing. No `await` on the first line, because awaiting there
   would wait for an event that only the click causes (Lecture 11.1; the download version of that mistake hangs
   until the test timeout in Lecture 11.5).
3. Yes. The lesson asserts the first tab's heading "Order ORD-1022" after opening the invoice and checks that
   `context.pages()` has length 2 (Lecture 11.1).

## Verified runs

Run on 2026-12-13 with Playwright 1.66.0, `ORDERLY_PORT=4252`, each file with `--repeat-each=3`.

Broken (`3 failed`, each in about 5.2 s), tail of the first failure:

```text
    Error: expect(page).toHaveTitle(expected) failed

    Expected: "Invoice ORD-1022 · Orderly"
    Received: "Order ORD-1022 · Orderly"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveTitle" with timeout 5000ms
        14 × locator resolved to <html lang="en">…</html>
           - unexpected value "Order ORD-1022 · Orderly"
```

Fixed:

```text
  3 passed (1.5s)
```
