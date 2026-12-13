# 35.4 The code review checklist

- **Type:** demo
- **Code:** `review-checklist.md`, `pull-request.spec.ts`, `customers-page.ts`, `customer-builder.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`review-checklist.md` is the short list a reviewer works through: the things lint and the runner cannot judge.
`pull-request.spec.ts` holds a test as submitted in a pull request (`customers test 1`: a vague name, a literal
email `ines@example.test`, the real check hidden in the page object's `checkSaved()`, and a URL assertion
`toHaveURL(/customers/)` that the new-customer page `/customers/new` would already satisfy) next to the reviewed
version (a behaviour name, data from `buildCustomer()`, the heading assertion in the test). The third test lints
the file with ESLint's Node API: 0 errors, 0 warnings. Both versions pass and lint is silent; only the review
finds the difference.

## Commands on camera

```sh
npx playwright test course/lessons/35-04-the-code-review-checklist --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly with a fresh in-memory database):

```text
Running 3 tests using 1 worker
  ✓  1 [chromium] › …/pull-request.spec.ts:9:1 › customers test 1 (209ms)
  ✓  2 [chromium] › …/pull-request.spec.ts:20:1 › an admin adds a customer and sees its page (260ms)
ESLint: 0 errors, 0 warnings
  ✓  3 [chromium] › …/pull-request.spec.ts:34:1 › lint passes both versions (896ms)
  3 passed (1.7s)
```

## Deliberate failure

None. Found while writing it: without the URL assertion, `playwright/expect-expect` warns "Test has no
assertions" on the submitted test, so lint does catch an assertion that is only inside a page object when the test
has none at all. A weak assertion in the test silences it, which is the reviewer's job to spot.

## VERIFY

- Resolved: `/customers/new` has the labels Name and Email and the button Save; after saving, the customer's
  page shows a heading with the name (as in 30.7).
- Resolved: ESLint 10.16.0 `new ESLint().lintFiles()` with the repo's `eslint.config.mjs`.
- Open: the real pull request with review comments on GitHub (outline "Real on screen") is not made here.
