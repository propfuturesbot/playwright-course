# 38.7 Visual baselines in CI via Docker

- **Type:** demo
- **Code:** `gallery.spec.ts`, `update-linux-baselines.sh`, `visual.yml`, `gallery.spec.ts-snapshots/product-cards-chromium-linux.png`, `gallery.spec.ts-snapshots/product-cards-chromium-darwin.png`
- **Playwright:** 1.66.0

## What it demonstrates

One screenshot test, two baselines named by platform. `gallery.spec.ts` compares the "Product cards" region of
`/playground/locators` with `product-cards.png`. On a Mac Playwright looks for
`product-cards-chromium-darwin.png`; in Linux it looks for `product-cards-chromium-linux.png`, so a Mac file is never
used on the runner. `update-linux-baselines.sh` makes the Linux file inside the pinned image
`mcr.microsoft.com/playwright:v1.66.0-noble` (a copy of the repo without the Mac's `node_modules`, `npm ci`, then
`--update-snapshots`) and copies only the Linux PNG back. `visual.yml` runs the same tests as a container job in
the same image, so CI compares Linux with Linux. A deliberate dark-theme change shows the test still catches a real
difference.

## Commands on camera

```sh
bash course/lessons/38-07-visual-baselines-in-ci-via-docker/update-linux-baselines.sh
npx playwright test course/lessons/38-07-visual-baselines-in-ci-via-docker/gallery.spec.ts
npx playwright test course/lessons/38-07-visual-baselines-in-ci-via-docker/gallery.spec.ts --update-snapshots
npx playwright test course/lessons/38-07-visual-baselines-in-ci-via-docker/gallery.spec.ts
```

Real results on 2026-12-12.

`update-linux-baselines.sh` (Docker Desktop on macOS, image `v1.66.0-noble`), last lines:

```text
Running 1 test using 1 worker

A snapshot doesn't exist at /work/course/lessons/38-07-visual-baselines-in-ci-via-docker/gallery.spec.ts-snapshots/product-cards-chromium-linux.png, writing actual.
  ✓  1 [chromium] › …/gallery.spec.ts:6:1 › the product cards look right (346ms)

  1 passed (975ms)
```

On the Mac with only the Linux file present, exit 1: the Linux baseline is not used on macOS.

```text
  ✘  1 [chromium] › …/gallery.spec.ts:6:1 › the product cards look right (351ms)

    Error: A snapshot doesn't exist at …/gallery.spec.ts-snapshots/product-cards-chromium-darwin.png, writing actual.

  1 failed
```

`--update-snapshots` on the Mac: `1 passed (1.5s)`, writing `product-cards-chromium-darwin.png`. The plain run after
it: `1 passed (1.4s)`. A compare run in the container against the Linux file: `1 passed (920ms)`.

`verify-lesson.py` on 2026-12-12: `1 passed (892ms)` (the darwin baseline), then `VERIFY PASS`.

## Deliberate failure

Show that the Linux baseline still catches a change. In `gallery.spec.ts` (do not commit), in the container:

- old text: `  await page.goto('/playground/locators');`
- new text:

  ```ts
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/playground/locators');
  ```

Real output on 2026-12-12 in the `v1.66.0-noble` container:

```text
  ✘  1 [chromium] › …/gallery.spec.ts:6:1 › the product cards look right (476ms)

    Error: expect(locator).toHaveScreenshot(expected) failed

    Locator: getByRole('region', { name: 'Product cards' })
      482039 pixels (ratio 0.98 of all image pixels) are different.

      Snapshot: product-cards.png

    Expected: …/gallery.spec.ts-snapshots/product-cards-chromium-linux.png
    Received: test-results/…/product-cards-actual.png
    Diff:     test-results/…/product-cards-diff.png
```

## VERIFY

- Real run: https://github.com/propfuturesbot/playwright-course/actions/runs/49126774851 (2026-12-13), `.github/workflows/lesson-38-7-visual.yml`, the same container job as `visual.yml` started by hand: the pinned image pulled, `1 passed (1.8s)` against the Linux baseline, artifact `playwright-report`. Log lines in `ci-run.txt`.
- Resolved: snapshot file names carry browser and platform (`...-chromium-darwin.png`); "browser rendering varies by
  host OS, version, settings, hardware ... run in the same environment where baselines were generated"
  (research/01 Visual comparisons, https://playwright.dev/docs/test-snapshots). The real runs show both names.
- Resolved: `--update-snapshots` without a value is the `changed` mode; a missing baseline is written
  (`npx playwright test --help` of 1.66.0: `-u, --update-snapshots [mode]`, choices all, changed, missing, none,
  default, preset changed).
- Resolved: the image tag. The docs page lists `vX.Y.Z-noble` tags (research/01 Docker, which shows v1.64.1 because
  the page lagged); `docker pull mcr.microsoft.com/playwright:v1.66.0-noble` succeeded on 2026-12-12 and ran the test.
  The image holds browsers but not the Playwright package, so the script runs `npm ci` inside.
- Resolved: the container job form (`container.image`, `options: --user 1001`, no browser install step) is from
  https://playwright.dev/docs/ci (research/01 line on GitHub Actions via containers). `visual.yml` was parsed as YAML
  (Ruby `YAML.load_file`) on 2026-12-12; it was not run on GitHub.
- Resolved: the region name "Product cards" is from the running page (`/playground/locators`, public, no sign-in).
- Changed from the outline: Orderly has no visual gallery and no `?bug=` switch; the page is the Product cards
  exercise and the planted change is the dark theme.
- Open: the CI run of `visual.yml` (a push to the course repo) and the report's image diff slider need a person.
- Open: the Mac's darwin baseline is committed only so the lesson also passes on a Mac; on camera, say that CI
  compares only the Linux file.
