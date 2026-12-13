# 33.14 Path aliases with tsconfig `paths`, and scripts

- **Type:** demo
- **Code:** `tests/customers/customers-list.spec.ts`, `tests/api/customers-api.spec.ts`, `framework/fixtures.ts`, `framework/customers-page.ts`, `aliases.config.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

One alias instead of long relative imports. This folder's `tsconfig.json` extends the repository's and adds
`compilerOptions.paths` `"@framework/*": ["./framework/*"]` (no `baseUrl`: paths resolve from the tsconfig's own
folder). The specs live two folders down in `tests/customers/` and `tests/api/` and import
`'@framework/fixtures'`; before the alias the same import was `'../../framework/fixtures'`. Playwright reads
`paths` from the nearest `tsconfig.json` itself, so no extra tool is needed. The folder's `package.json` names the
common runs: `test:smoke` (`--grep @smoke`), `test:api` (`--grep @api`), `typecheck` (`tsc --noEmit -p
tsconfig.json`) and `report` (`playwright show-report`).

Because the repository's root `tsconfig.json` has no alias, it excludes this folder, and this folder is
type-checked with its own `tsconfig.json` (`npm run typecheck` here).

## Commands on camera

```sh
npx playwright test -c course/lessons/33-14-path-aliases-with-tsconfig-paths-and-scripts/aliases.config.ts
```

Real result on 2026-12-13 (macOS, Orderly on a private port with the same seed):

```text
Running 2 tests using 2 workers

  ✓  2 [chromium] › …/tests/api/customers-api.spec.ts:3:1 › the customers API lists customers @api (39ms)
  ✓  1 [chromium] › …/tests/customers/customers-list.spec.ts:3:1 › the customers list opens @smoke (166ms)

  2 passed (519ms)
```

The scripts, run in this folder on 2026-12-13 (Orderly on port 4100), each exit 0:

```text
> test:smoke
> playwright test -c aliases.config.ts --grep @smoke
  ✓  1 [chromium] › tests/customers/customers-list.spec.ts:3:1 › the customers list opens @smoke (162ms)
  1 passed (476ms)

> test:api
> playwright test -c aliases.config.ts --grep @api
  ✓  1 [chromium] › tests/api/customers-api.spec.ts:3:1 › the customers API lists customers @api (40ms)
  1 passed (263ms)

> typecheck
> tsc --noEmit -p tsconfig.json
```

`npm run report` starts a local server for the HTML report and waits for Ctrl+C; it was not run here.

## Deliberate failure

None. The "before" import, `'../../framework/fixtures'`, was run on 2026-12-13 with `--grep @smoke`: `1 passed`.
It is shown as an edit and reverted.

## VERIFY

- Resolved: Playwright honors `paths` (and `baseUrl`) from tsconfig (https://playwright.dev/docs/test-typescript);
  here without `baseUrl`, picked up from this folder's `tsconfig.json` (the real runs above).
- Resolved: `npx tsc --noEmit` at the root (folder excluded) and `npm run typecheck` here both exit 0.
- Open: the repository's own root `package.json` scripts are unchanged; these scripts belong to this lesson folder.
