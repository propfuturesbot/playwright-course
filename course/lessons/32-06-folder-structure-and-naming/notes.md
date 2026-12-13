# 32.6 Folder structure and naming

- **Type:** demo
- **Code:** `playwright.config.ts`, `WHERE-DOES-X-GO.md`, `src/fixtures/index.ts`, `tests/customers/customers-list.spec.ts`, `tests/orders/orders-list.spec.ts`, `tests/api/health.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The Orderly framework skeleton, before any layer is written: one folder per layer under `src/` (config, api,
components, pages, flows, fixtures, data, matchers, utils), each with a short `README.md` that names the layer, its
one rule and its file naming, and the specs under `tests/` grouped by feature (customers, orders, api).
`WHERE-DOES-X-GO.md` is the table a new person uses to guess a path right the first time, with the naming
convention (kebab-case files with the layer as a suffix, PascalCase classes ending in the layer, camelCase
fixtures). The skeleton's own `playwright.config.ts` points `testDir` at `tests/`, and `--list` proves it loads;
the three placeholder specs import `test` and `expect` only from `src/fixtures`.

## Commands on camera

Run from the repository root (the config is in the lesson folder):

```sh
npx playwright test -c course/lessons/32-06-folder-structure-and-naming/playwright.config.ts --list
```

Real output on 2026-12-12:

```text
Listing tests:
  [chromium] › api/health.spec.ts:3:1 › the API answers on health
  [chromium] › customers/customers-list.spec.ts:3:1 › the customers list opens
  [chromium] › orders/orders-list.spec.ts:3:1 › the orders list opens
Total: 3 tests in 3 files
```

The three skeleton specs also run under the repository config (`python3 course/tools/verify-lesson.py`,
chromium, fresh Orderly) on 2026-12-12: `3 passed (872ms)`, `VERIFY PASS`.

## Deliberate failure

None.

## VERIFY

- Resolved: `testDir`, `testMatch`, `projects`, `webServer` (with `cwd`, `env`, `url`, `reuseExistingServer`)
  and `-c, --config <file>` / `--list` are in research/01 (Configuration, Web server, Command line). The
  `webServer.cwd` is relative to the config file, so it is `../../../app` here.
- Resolved: routes and names from the app: `/customers` (table "Customers"), `/orders` (heading "Orders"),
  `/api/health`.
- Resolved: the where-does-X-go table follows the owner's earlier `docs/ARCHITECTURE.md` in mobilewright-course
  ("Where does X go?"), rewritten for Orderly's web layers; no text copied.
- Open: the folder and file names are the plan for section 33. Lessons 33.x keep their code in their own lesson
  folders (course rule), so the names here must be checked against what 33.x actually ship before filming, and the
  Mermaid diagram that maps each folder to its layer is drawn from this tree.
- Open: `src/fixtures/index.ts` signs in through `course/lessons/_shared/sign-in.ts` for now; the real framework
  replaces that in 33.8 and 33.9.
