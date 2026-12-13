# 35.1 Type-check and lint: `tsc --noEmit` and ESLint

- **Type:** demo
- **Code:** `customer-search.spec.ts`, `lint.eslint.config.mjs`, `tsconfig.json`
- **Playwright:** 1.66.0

## What it demonstrates

Playwright transforms TypeScript but does not type-check it, so a test with type errors still runs, and a
Playwright call without `await` can still pass by luck. Two checks catch both before a test ever runs:
`npx tsc -p tsconfig.json --noEmit` (the repo's `tsconfig.json` already includes `course/lessons/**/*.ts`) and
ESLint with `typescript-eslint`, the type-aware rule `@typescript-eslint/no-floating-promises`, and
`eslint-plugin-playwright`'s `flat/recommended` config (which turns on `playwright/missing-playwright-await`).
The deliberate failure is shown in the right order: the broken Orderly test passes under `npx playwright test`,
then `tsc` and the lint name both mistakes.

## Commands on camera

```sh
npx playwright test customer-search.spec.ts
npx tsc -p tsconfig.json --noEmit
npx eslint -c course/lessons/35-01-type-check-and-lint-tsc-noemit-and-eslint/lint.eslint.config.mjs course/lessons/35-01-type-check-and-lint-tsc-noemit-and-eslint
```

Real results on 2026-12-12:

- `npx eslint -c ...` on the clean folder: exit 0, no output.
- `npx tsc -p tsconfig.json --noEmit`: no error in this lesson's files. On 2026-12-12 the repo-wide run did report
  errors in another lecture that was being written at the same time; filmed on a clean commit it prints nothing.
- The spec, run by `python3 course/tools/verify-lesson.py` (chromium, fresh Orderly):

```text
Running 1 test using 1 worker

  ✓  1 [chromium] › …/customer-search.spec.ts:6:1 › search finds the customers of one company (986ms)

  1 passed (1.8s)

VERIFY PASS
```

## Deliberate failure

A type error and a forgotten `await` in `customer-search.spec.ts` (do not commit them):

- old text: `  const query: string = 'Driftwood';`
  new text: `  const query: number = 'Driftwood';`
- old text: `  await page.getByLabel('Search customers').fill(query);`
  new text: `  page.getByLabel('Search customers').fill(query);`

Real output on 2026-12-12 (paths shortened to `…`). First the test, still green:

```text
Running 1 test using 1 worker

  ✓  1 [chromium] › …/customer-search.spec.ts:6:1 › search finds the customers of one company (963ms)

  1 passed (1.7s)
```

Then `npx tsc -p tsconfig.json --noEmit`:

```text
course/lessons/35-01-type-check-and-lint-tsc-noemit-and-eslint/customer-search.spec.ts(14,9): error TS2322: Type 'string' is not assignable to type 'number'.
course/lessons/35-01-type-check-and-lint-tsc-noemit-and-eslint/customer-search.spec.ts(15,44): error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.
```

Then the lint command:

```text
…/customer-search.spec.ts
  15:3  error  Promises must be awaited, end with a call to .catch, end with a call to .then with a rejection handler or be explicitly marked as ignored with the `void` operator  @typescript-eslint/no-floating-promises

✖ 1 problem (1 error, 0 warnings)
```

Note: on this line only `no-floating-promises` fired; `playwright/missing-playwright-await` stayed quiet in the
real run. Say "the TypeScript rule caught it", not the plugin. Open: why the plugin rule skips `locator.fill()`
(read its docs page before saying anything about it on camera).

## VERIFY

- Resolved: https://playwright.dev/docs/test-typescript says Playwright does not type-check and recommends
  `npx tsc -p tsconfig.json --noEmit` (research/01 "TypeScript"); best-practices recommends
  `@typescript-eslint/no-floating-promises` and `tsc --noEmit` on CI (research/01 "Best Practices").
- Resolved (outline VERIFY): `eslint-plugin-playwright` 2.12.2 in node_modules; its README lists
  `missing-playwright-await` ("Enforce Playwright APIs to be awaited") as recommended, and its built config
  `flat/recommended` sets `"playwright/missing-playwright-await": "error"` and `"playwright/no-wait-for-timeout":
  "warn"`. Flat config with `defineConfig` from `eslint/config`, as in the repo's own `eslint.config.mjs`.
- Resolved: the lesson config is named `lint.eslint.config.mjs` so ESLint's lookup never uses it for
  `npm run lint`; it runs only with `-c`. The repo's real config (`eslint.config.mjs`) has the same two pieces.
- Resolved: "Driftwood" matches the 4 seeded customers of Driftwood Labs ("Showing 1 to 4 of 4 customers").
- Open: the VS Code squiggle on the missing `await` and the Mermaid diagram are recorded at filming time.
