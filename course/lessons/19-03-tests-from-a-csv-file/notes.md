# 19.3 Tests from a CSV file

- **Type:** demo
- **Code:** `products.csv`, `read-csv.ts`, `products.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Test data kept in a spreadsheet, not retyped into code. `products.csv` holds five Orderly products with a
`test_case` column. `products.spec.ts` reads the file at the top of the module, while Playwright collects the
tests, and a `for...of` loop creates one test per record, named from `test_case`. Each test opens the product's
store page (`/shop/<SKU>`) and checks its name and price. `--list` shows one test per row before anything runs.

## Commands on camera

```sh
npx playwright test products.spec.ts --list
npx playwright test products.spec.ts
```

Real results on 2026-12-12, chromium: `--list` printed `product page: chair`, `product page: desk`,
`product page: keyboard`, `product page: notebook`, `product page: licence` and `Total: 5 tests in 1 file`; the run
printed `5 passed (938ms)`. VERIFY PASS.

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/test-parameterize read on 2026-12-12: "The Playwright test-runner runs in
  Node.js, this means you can directly read files from the file system", parsed with `parse` from
  `csv-parse/sync` with `columns: true` and `skip_empty_lines: true`, then a `for` loop calling `test()` named
  from `test_case`.
- Resolved (outline VERIFY): the page does NOT say why the file is read synchronously. Do not present the
  "collection time" reason as a quote from the docs; say it as our own explanation (tests are declared when the
  file is loaded, before anything is awaited).
- Resolved: from the running app: each `/shop/<SKU>` page has a region named after the product with a level-1
  heading and the price text (`Task chair`, `$189.00`, and so on).
- Open (owner decision): `csv-parse` is not a dependency of this repository, and lessons may not change
  `package.json`. `read-csv.ts` is a small stand-in that behaves like `columns: true, skip_empty_lines: true` for
  plain values (no quoted commas). To film the docs version exactly, add the dev dependency
  (`npm install -D csv-parse`) and replace the import with `import { parse } from 'csv-parse/sync'` plus
  `fs.readFileSync`, then re-run the lesson.
- Open: there is no product form in the back office (products are read-only), so the browser shows the store's
  product page instead of a form.
