# 4.5 Modules: import and export

- **Type:** demo
- **Code:** `customer-name.ts`, `customer-list.spec.ts`, `customer-detail.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The customer-name helper from 4.2 moves into its own file, `customer-name.ts`, with two named exports: the
function `fullName` and the type `Person`. Two Orderly tests import it instead of copying it: one checks the link
"Avery Abbot" on `/customers`, the other the heading on the customer's detail page. `customer-list.spec.ts` also
shows a type-only import (`import type { Person }`). The first line of every test file is an import too:
`import { test, expect } from '@playwright/test'`.

## Commands on camera

```sh
npx playwright test course/lessons/04-05-modules-import-and-export
```

Real result on 2026-12-12 (chromium, `python3 course/tools/verify-lesson.py`):

```text
  ✓  1 [chromium] › course/lessons/04-05-modules-import-and-export/customer-detail.spec.ts:5:1 › the detail page has the name (187ms)
  ✓  2 [chromium] › course/lessons/04-05-modules-import-and-export/customer-list.spec.ts:8:1 › the customer is in the list (210ms)

  2 passed (1.7s)

VERIFY PASS
```

## Deliberate failure

Import a name the module does not export. Edit `customer-list.spec.ts` (do not commit it):

- old text: `import { fullName } from './customer-name';` and `page.getByRole('link', { name: fullName(avery) }),`
- new text: `import { fullname } from './customer-name';` and `page.getByRole('link', { name: fullname(avery) }),`

Real output on 2026-12-12 (a copy named `tmp-broken.spec.ts` in this folder, then deleted). `npx tsc -p
tsconfig.json --noEmit`:

```text
course/lessons/04-05-modules-import-and-export/tmp-broken.spec.ts(3,10): error TS2724: '"./customer-name"' has no exported member named 'fullname'. Did you mean 'fullName'?
```

The test run (Playwright does not type-check, so it only fails when the line runs):

```text
    TypeError: (0 , _customerName.fullname) is not a function
```

## VERIFY

- Resolved: names from the running app (2026-12-12): link "Avery Abbot" on `/customers`; heading level 1
  "Avery Abbot" on `/customers/cus_001`.
- Resolved: `npx eslint course/lessons/04-05-modules-import-and-export` is clean; `tsc` covers the helper
  (`course/lessons/**/*.ts` is in the root tsconfig).
- Open: the lecture's interview question compares named and default exports; the code shows only named exports
  (the course uses named exports throughout). Say so in the narration rather than adding a default export.
- TODO(recording): Go to Definition from a test to `customer-name.ts` in VS Code; https://playwright.dev/docs/pom
  at its opening section.
