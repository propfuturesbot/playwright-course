# 35.2 Architecture rules as lint: no locators in tests, no sleeps, no bare `page` in flows

- **Type:** demo
- **Code:** `rules.eslint.config.mjs`, `customers.spec.ts`, `flows/find-customers.ts`, `pages/customers-page.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Three framework rules turned into checks that run on every change, in one ESLint flat config. Rule 1: a spec
file may not call `locator()` or any `getBy*()` (ESLint's own `no-restricted-syntax` with an AST selector);
locators live in page objects. Rule 2: no `page.waitForTimeout()` anywhere (the `eslint-plugin-playwright` rule
`playwright/no-wait-for-timeout`, raised from the plugin's "warn" to "error"); the docs list `waitForTimeout`
under Deprecated. Rule 3: a file under `flows/` may not name `page` at all, so flows talk to page objects only.
The small Orderly framework (page object, flow, spec) passes all three; the deliberate failure shows each rule
naming the file, the line and the reason.

## Commands on camera

```sh
npx eslint -c course/lessons/35-02-architecture-rules-as-lint-no-locators-in-tests-no-sleeps-no-bare-page-in-flows/rules.eslint.config.mjs course/lessons/35-02-architecture-rules-as-lint-no-locators-in-tests-no-sleeps-no-bare-page-in-flows
npx playwright test customers.spec.ts
```

Real results on 2026-12-12: the `npx eslint` command exits 0 with no output (clean framework). The spec, run by
`python3 course/tools/verify-lesson.py` on chromium against a fresh Orderly:

```text
Running 1 test using 1 worker

  ✓  1 [chromium] › …/customers.spec.ts:8:1 › search narrows the list to one company (962ms)

  1 passed (2.2s)

VERIFY PASS
```

## Deliberate failure

Three violations at once (do not commit them), then the same `npx eslint -c ...` command.

1. `customers.spec.ts`, old text: `  await expect(customers.rowCount).toHaveText(`
   new text: `  await expect(page.getByText(/^Showing /)).toHaveText(`
2. `flows/find-customers.ts`, old text: `  await customers.searchFor(text);`
   new text (two lines):

   ```ts
     await customers.searchFor(text);
     await customers.page.waitForTimeout(500);
   ```

Real output on 2026-12-12 (folder path shortened to `…`):

```text
…/customers.spec.ts
  18:16  error  No locators in specs: add it to a page object  no-restricted-syntax

…/flows/find-customers.ts
  10:9   error  Unexpected use of page.waitForTimeout()    playwright/no-wait-for-timeout
  10:19  error  No bare page in flows: pass a page object  no-restricted-syntax

✖ 3 problems (3 errors, 0 warnings)
```

The second edit also breaks the type-check (`page` is private on the page object), which 35.1's `tsc` step
catches on its own.

## VERIFY

- Resolved (outline VERIFY, per rule): rule 1 and rule 3 use ESLint's core `no-restricted-syntax` (selector +
  message), because the plugin has no "no locators in this folder" rule (its `no-raw-locators` only bans
  `page.locator()`, not `getBy*`). Rule 2 uses the plugin's `no-wait-for-timeout` ("Disallow usage of
  `page.waitForTimeout()`", listed in the README of eslint-plugin-playwright 2.12.2 in node_modules; it is "warn"
  in `flat/recommended`, set to "error" here). A separate script was not needed.
- Resolved: `waitForTimeout` is in the Deprecated part of https://playwright.dev/docs/api/class-page (outline).
- Resolved: the Orderly label "Search customers" and the text "Showing 1 to 4 of 4 customers" for "Driftwood"
  (4 seeded customers of Driftwood Labs) come from the app source and the passing run.
- Resolved: the lesson config is named `rules.eslint.config.mjs`, not `eslint.config.mjs`, so ESLint's config
  lookup never picks it up for `npm run lint`; it runs only with `-c`.
- Open: the Mermaid component diagram with the three banned arrows is drawn at recording time.
