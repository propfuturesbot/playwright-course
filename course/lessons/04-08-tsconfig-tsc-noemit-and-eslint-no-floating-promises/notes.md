# 4.8 tsconfig, `tsc --noEmit` and ESLint `no-floating-promises`

- **Type:** demo
- **Code:** `checked.spec.ts`, `tsconfig.json`, `eslint.config.mjs`
- **Playwright:** 1.66.0

## What it demonstrates

Playwright transforms TypeScript itself and does not type-check, so a test with a type error still runs, and can
even pass. Two inspectors stop that before a browser opens: `npx tsc -p tsconfig.json --noEmit` (the repo's
`tsconfig.json`, `strict`, covering `course/lessons/**/*.ts`) and ESLint with the
`@typescript-eslint/no-floating-promises` rule (the repo's `eslint.config.mjs`). The lecture breaks
`checked.spec.ts` with a string in a `number` (the test still passes, `tsc` refuses it) and takes the missing
`await` from lecture 4.4 (ESLint refuses it). Then the fixed test runs green on Orderly. Of the tsconfig
options, Playwright itself reads only `allowJs`, `baseUrl`, `paths`, `jsx`, `jsxFactory`, `jsxFragmentFactory`,
`jsxImportSource`, `useDefineForClassFields`, `references` and `extends` (`target` only to decide
`useDefineForClassFields`).

## Commands on camera

```sh
npx tsc -p tsconfig.json --noEmit
npx eslint course/lessons/04-08-tsconfig-tsc-noemit-and-eslint-no-floating-promises
npx playwright test course/lessons/04-08-tsconfig-tsc-noemit-and-eslint-no-floating-promises
```

Real results on 2026-12-12 on the committed files: `tsc` printed nothing (exit code 0); `eslint` printed nothing;
the test (chromium, `python3 course/tools/verify-lesson.py`):

```text
  ✓  1 [chromium] › course/lessons/04-08-tsconfig-tsc-noemit-and-eslint-no-floating-promises/checked.spec.ts:7:1 › the first page shows ten customers (167ms)

  1 passed (1.4s)

VERIFY PASS
```

## Deliberate failure

Two edits, made in copies in this folder and deleted afterwards (do not commit them):

1. In `checked.spec.ts`, old text `const pageSize: number = 10;`, new text `const pageSize: number = '10';`
   (copy `tmp-broken.spec.ts`).
2. Lecture 4.4's `awaited.spec.ts` without the `await` on the "New customer" click (copy `tmp-floating.spec.ts`).

Real output on 2026-12-12. Playwright runs the type error and the test passes:

```text
  ✓  1 [chromium] › course/lessons/04-08-tsconfig-tsc-noemit-and-eslint-no-floating-promises/tmp-broken.spec.ts:7:1 › the first page shows ten customers (163ms)

  1 passed (914ms)
```

`npx tsc -p tsconfig.json --noEmit` (exit code 2):

```text
course/lessons/04-08-tsconfig-tsc-noemit-and-eslint-no-floating-promises/tmp-broken.spec.ts(5,7): error TS2322: Type 'string' is not assignable to type 'number'.
```

`npx eslint course/lessons/04-08-tsconfig-tsc-noemit-and-eslint-no-floating-promises` (path shortened to `~`):

```text
~/Documents/playwright-course/course/lessons/04-08-tsconfig-tsc-noemit-and-eslint-no-floating-promises/tmp-floating.spec.ts
  29:3  error  Promises must be awaited, end with a call to .catch, end with a call to .then with a rejection handler or be explicitly marked as ignored with the `void` operator  @typescript-eslint/no-floating-promises

✖ 1 problem (1 error, 0 warnings)
```

## VERIFY

- Resolved (outline VERIFY "build and run the ESLint config in the repo first"): the repo's `eslint.config.mjs`
  already uses typescript-eslint `configs.recommended` with `parserOptions.projectService: true` and sets
  `'@typescript-eslint/no-floating-promises': 'error'`; the real run above shows it catching the missing `await`.
  The repo's `npm run check` runs `tsc --noEmit`, ESLint and the lesson checker, and CI runs `npm run check`.
- Resolved: research/01 (TypeScript page): Playwright does not type-check; recommended
  `npx tsc -p tsconfig.json --noEmit` in CI; the supported tsconfig options listed above. Best practices: lint
  with `@typescript-eslint/no-floating-promises` and run `tsc --noEmit` on CI.
- Resolved: "Showing 1 to 10 of 60 customers" on `/customers` of a fresh workspace (running app, 2026-12-12).
- Open: the tsc exit code (2) was measured; the ESLint exit code was not captured (the output went through a pipe).
  ESLint exits non-zero on errors; check it on camera.
- TODO(recording): https://playwright.dev/docs/test-typescript at its section on type checking.
