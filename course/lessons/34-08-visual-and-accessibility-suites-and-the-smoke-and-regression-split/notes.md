# 34.8 Visual and accessibility suites, and the smoke and regression split

- **Type:** demo
- **Code:** `suites.config.ts`, `visual.test.ts`, `a11y.test.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`suites.config.ts` turns section 34 into three projects: `functional` (the UI, API and hybrid specs of lectures
34.1 to 34.7), `visual` (`toHaveScreenshot` of the sign-in page and the customers page, in a workspace with a
fixed name) and `accessibility` (`toMatchAriaSnapshot` of the sign-in form and the customer form). Ten
tests of 34.1 to 34.7 carry the tag `@smoke`; `--grep @smoke` is the short run, no filter is the full regression.
The visual and accessibility tests end in `.test.ts` so only this config runs them.

## Commands on camera

```sh
npx playwright test -c course/lessons/34-08-visual-and-accessibility-suites-and-the-smoke-and-regression-split/suites.config.ts --grep @smoke
npx playwright test -c course/lessons/34-08-visual-and-accessibility-suites-and-the-smoke-and-regression-split/suites.config.ts
```

Real results on 2026-12-12, each run with a fresh Orderly (`…` is the lesson path). Smoke:

```text
Running 10 tests using 7 workers
  ✓   2 [functional] › …/api.spec.ts:18:3 › customers API › create returns the customer and its address @smoke (69ms)
  ✓   8 [functional] › …/api.spec.ts:68:3 › customers API › the list is paged @smoke (45ms)
  ✓   3 [functional] › …/dashboard.spec.ts:15:3 › slow dashboard › stat cards load their values @smoke (284ms)
  ✓   5 [functional] › …/hybrid.spec.ts:16:1 › an order made through the API shows in the table @smoke (320ms)
  ✓   7 [functional] › …/roles.spec.ts:6:1 › a viewer cannot delete a customer in the UI @smoke (361ms)
  ✓   1 [functional] › …/files.spec.ts:12:3 › files › an uploaded file downloads with the same content @smoke (413ms)
  ✓   4 [functional] › …/customers.spec.ts:15:3 › customers › an admin creates a customer @smoke (439ms)
  ✓   9 [functional] › …/roles.spec.ts:29:1 › the API refuses the viewer too @smoke (160ms)
  ✓   6 [functional] › …/orders.spec.ts:17:3 › orders › a manager places an order due in 3 days @smoke (856ms)
  ✓  10 [functional] › …/customers.spec.ts:35:3 › customers › search finds customers by company @smoke (938ms)
  10 passed (2.2s)
```

Full regression (all three projects):

```text
Running 31 tests using 9 workers
  ✓   9 [functional] › …/api.spec.ts:18:3 › customers API › create returns the customer and its address @smoke (49ms)
  ⋮
  ✓  19 [functional] › …/dashboard.spec.ts:24:3 › slow dashboard › the sales report replaces its spinner (3.5s)
  ✓  30 [functional] › …/dashboard.spec.ts:44:3 › slow dashboard › the status badge turns Ready (4.4s)
  ✓  31 [functional] › …/dashboard.spec.ts:51:3 › slow dashboard › the status endpoint reports ready (5.0s)
  31 passed (14.2s)
```

The baselines were made first with `--update-snapshots=missing --repeat-each=3` (three passing runs of each
visual test).

## Deliberate failure

A planted visual bug. Edit `visual.test.ts` (do not commit it), then run
`npx playwright test -c …/suites.config.ts --project=visual`:

- old text:

  ```ts
    await page.goto('/customers');
  ```

- new text:

  ```ts
    await page.goto('/customers');
    await page.addStyleTag({
      content: 'h1 { letter-spacing: 2px; }',
    });
  ```

Real output on 2026-12-12 (the diff image shows only the "Customers" heading changed):

```text
Running 2 tests using 1 worker
  ✓  1 [visual] › …/visual.test.ts:5:1 › the sign-in page looks the same (106ms)
  ✘  2 [visual] › …/visual.test.ts:10:1 › the customers table looks the same (381ms)
    Error: expect(page).toHaveScreenshot(expected) failed
      618 pixels (ratio 0.01 of all image pixels) are different.
      Snapshot: customers.png
  …
  1 failed
    [visual] › …/visual.test.ts:10:1 › the customers table looks the same 
  1 passed (1.2s)
```

## VERIFY

- Resolved: `toHaveScreenshot` with a name, `maxDiffPixels` per project in `expect`, and the warning that
  rendering varies by host OS, so baselines must come from the environment that compares them; `toMatchAriaSnapshot` templates are partial, in order
  (research/01-playwright-docs.md, Visual comparisons, Aria snapshots). Tags with `{ tag: '@smoke' }` and `--grep`.
- Resolved: the first baseline was unstable (1225 pixels different on the next run): the generated workspace
  name has a different width each run and moved the navigation links. The test now creates its workspace with
  a fixed name (`POST /api/test/workspaces` takes `{ "name": "..." }`, app/README.md); three repeats and the
  full run then passed.
- Open: the baselines in `visual.test.ts-snapshots/` were made on macOS (`-visual-darwin.png`). CI on Linux needs
  its own baselines, made in the pinned Playwright Docker image (section 38.7); until then run the visual project
  on macOS only.
- Open, NOT DONE: Orderly has no visual gallery with planted bugs and no clean and broken accessibility pages
  (SPEC.md, later slices), so the suites use the sign-in, customers and customer-form pages.
- Open, NOT DONE: `@axe-core/playwright` is not installed in the repo (and is UNVERIFIED in
  research/04-integrations.md), so the accessibility suite uses ARIA snapshots only. They catch missing names and
  roles, not contrast or the other axe rules.
