# 23.1 How `toHaveScreenshot` works

- **Type:** demo
- **Code:** `sign-in-page.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Three visual tests of Orderly's public sign-in page: an unnamed page screenshot, a named one (`sign-in.png`) and a
locator screenshot of the "Demo accounts" region. The mouse is parked with `page.mouse.move(-1, -1)`. The first
run fails and writes the references into `sign-in-page.spec.ts-snapshots/` with browser and platform in the name;
the second run passes.

Substitute example: the visual gallery page with `?bug=n` switches does not exist (`app/SPEC.md`, later slices).
The planted bug is the deliberate failure below.

## Commands on camera

```sh
npx playwright test sign-in-page.spec.ts
npx playwright test sign-in-page.spec.ts
npx playwright show-report
```

Real results on 2026-12-12, chromium on macOS. First run (no references): 3 failed, each with

```text
    Error: A snapshot doesn't exist at …/sign-in-page.spec.ts-snapshots/the-sign-in-page-looks-the-same-1-chromium-darwin.png, writing actual.
```

Files written: `the-sign-in-page-looks-the-same-1-chromium-darwin.png`, `sign-in-chromium-darwin.png`,
`demo-accounts-chromium-darwin.png`. Second run (verify-lesson): `3 passed (948ms)`, VERIFY PASS.
TODO(recording): the HTML report diff view.

## Deliberate failure

A planted layout change. In `sign-in-page.spec.ts` (do not commit), first line of the test 'a named screenshot':

- old text: (nothing)
- new text: `  await page.addStyleTag({ content: 'h1 { margin-left: 4px }' });`

Real output on 2026-12-12, `-g named`:

```text
    Error: expect(page).toHaveScreenshot(expected) failed
      737 pixels (ratio 0.01 of all image pixels) are different.
      Snapshot: sign-in.png
```

The call log shows "disabled all CSS animations", "waiting for fonts to load...", "captured a stable screenshot".

## VERIFY

- Resolved: first run writes the reference ("A snapshot doesn't exist at ..., writing actual."), later runs compare;
  it takes screenshots until two in a row match (research, Visual comparisons; same text in the real run).
- Resolved: the auto name `the-sign-in-page-looks-the-same-1-chromium-darwin.png` (test title, counter, project,
  platform) from the real run.
- Open: the baselines are macOS (`-darwin`). A Linux CI run needs its own (see 23.2).
- Open: replace the planted style with the gallery's `?bug=1` once that page exists.

## Linux baselines

The `-linux` files were written on 2026-12-13 in `mcr.microsoft.com/playwright:v1.66.0-noble` (the repo's own
`node_modules`, one `chromium` project with Desktop Chrome) against a fresh Orderly (in-memory database, seed date
2026-01-15) with `--update-snapshots=missing`; a second run in the same image passed against them. They are for
the recorded run on the Linux video worker.
