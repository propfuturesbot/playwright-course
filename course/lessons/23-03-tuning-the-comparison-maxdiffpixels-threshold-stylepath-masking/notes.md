# 23.3 Tuning the comparison: `maxDiffPixels`, `threshold`, `stylePath`, masking

- **Type:** demo
- **Code:** `orders-page.spec.ts`, `hide-due-dates.css`, `tuning.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Orderly's `/orders` page has a moving part: the relative due labels change every day. Each test fixes the browser
date with `page.clock.setFixedTime` and runs for two days. With `mask` on the due cells, or with a `stylePath`
stylesheet that hides `.due`, the 2026-01-16 screenshot matches the 2026-01-15 reference, while the rest stays
strict. A third test keeps everything visible with `threshold: 0.1` and `maxDiffPixels: 20`; the deliberate
failure shows that this small allowance still catches the changed labels. `tuning.config.ts` sets the same two
options for every screenshot under `expect.toHaveScreenshot`.

Substitute example: the gallery's canvas and SVG charts and `?bug` switches do not exist yet.

## Commands on camera

```sh
npx playwright test orders-page.spec.ts
npx playwright test -c course/lessons/23-03-tuning-the-comparison-maxdiffpixels-threshold-stylepath-masking/tuning.config.ts
```

Real results on 2026-12-12, chromium: first run wrote `orders-masked`, `orders-styled` and `orders` baselines (3
failed with "writing actual", 2 passed: the 2026-01-16 runs compared against the fresh references). Then
verify-lesson: `5 passed (1.6s)`, VERIFY PASS. Lesson config: `5 passed (1.6s)`.

## Deliberate failure

The due labels left visible on another day. In the test 'strict, with a small allowance' (do not commit):

- old text: `  await openOrders(page, '2026-01-15');`
- new text: `  await openOrders(page, '2026-01-16');`

Real output on 2026-12-12:

```text
    Error: expect(page).toHaveScreenshot(expected) failed
      1008 pixels (ratio 0.01 of all image pixels) are different.
```

## VERIFY

- Resolved: `threshold` (0 strict to 1 lax, default `0.2`), `maxDiffPixels` (unset by default), per call or in
  `expect: { toHaveScreenshot: {...} }`, and `stylePath` (research, Visual comparisons).
- Resolved (outline VERIFY): `mask` takes an array of locators (installed `test.d.ts`, `toHaveScreenshot` options);
  a locator matching many cells works (real run).
- Resolved: `.due` is the class of the due label span in `app/web/src/pages/Orders.tsx`.
- Open: `maskColor` and the other mask companions are not shown.

## Linux baselines

The `-linux` files were written on 2026-12-13 in `mcr.microsoft.com/playwright:v1.66.0-noble` (the repo's own
`node_modules`, one `chromium` project with Desktop Chrome) against a fresh Orderly (in-memory database, seed date
2026-01-15) with `--update-snapshots=missing`; a second run in the same image passed against them. They are for
the recorded run on the Linux video worker.
