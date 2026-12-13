# 49.5 Healer on a real failure, and "skip if the app is broken"

- **Type:** demo
- **Code:** `place-order.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A test that places an order on `/orders/new` goes red because it asks for a button named "Submit order", while
the app's button is "Place order" (the test is stale, the app is right). The healer replays the steps, looks at
the current page, and the acceptable patch is one changed name; `place-order.spec.ts` is the healed test, green.
The lecture also reads the healer's own instructions: when it is confident the test is correct and the app is
wrong, it marks the test `test.fixme()` with a comment, which the report shows as skipped. A person must read every
healer change: a renamed locator is fine, a stretched timeout or a new skip over a real bug is not.

## Commands on camera

```sh
python3 course/tools/verify-lesson.py course/lessons/49-05-healer-on-a-real-failure-and-skip-if-the-app-is-broken
```

Real result on 2026-12-12 (Playwright 1.66.0, chromium, fresh Orderly on port 4100): `1 passed (985ms)`, then the lesson checker and the typecheck: `VERIFY PASS`.

```text
  ✓  [chromium] › place-order.spec.ts:10:3 › Placing orders › Place an order for one product
  1 passed (985ms)
VERIFY PASS
```

The healer sessions need a person and an agent; not run here. TODO(recording).

## Deliberate failure

The stale test. Edit `place-order.spec.ts` (do not commit it), first "Place order" button only (line 22):

- old text: `    await page.getByRole('button', { name: 'Place order' }).click();`
- new text: `    await page.getByRole('button', { name: 'Submit order' }).click();`

Real output on 2026-12-12, on a copy of the file (`…` is the copy's path), against Orderly on another port:

```text
  ✘  1 …/stale/place-order.spec.ts:10:3 › Placing orders › Place an order for one product (30.0s)

    Test timeout of 30000ms exceeded.

    Error: locator.click: Test timeout of 30000ms exceeded.
    Call log:
      - waiting for getByRole('button', { name: 'Submit order' })

    > 22 |     await page.getByRole('button', { name: 'Submit order' }).click();
```

This is the input for the healer session; the expected healed diff is that one line back to "Place order".

## VERIFY

- Resolved: healer input and output from https://playwright.dev/docs/test-agents: it replays the failing steps,
  suggests a patch (locator update, wait adjustment, data fix), re-runs, and produces "A passing test, or a skipped
  test if the healer believes that functionality is broken".
- Resolved: the healer definition written by `init-agents` 1.66.0 (49.1, `playwright-test-healer.md`) says it
  marks such a test `test.fixme()` with a comment before the failing step, and "Do not ask user questions".
- Resolved: labels from the running app: combobox "Customer" with option "Avery Abbot", combobox "Product" with
  "Notebook A5 ($4.50)", button "Place order", dialog "Place order?" with its own "Place order" button, heading
  "Order ORD-…" after saving.
- Open (unblocked 2026-12-13): the second case, a planted defect in the buggy build. The build now exists
  (`?build=buggy` or the `x-orderly-build: buggy` header, app/README.md "The buggy build", commit 2d25e78); that half of the lecture, including the skipped (fixme) test in the HTML
  report, is not written yet. (The 49 debug activity already runs the healed file on the buggy build.)
- Open (outline VERIFY): the healer may fix, skip or stop; script all three outcomes as possible and narrate what
  the recorded session really did.
