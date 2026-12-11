# 7.4 `getByTestId` and `testIdAttribute`

- **Type:** demo
- **Code:** `test-id.spec.ts`, `data-qa.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

- `test-id.spec.ts`: `getByTestId('build-info')` for a box with no role and no label, then a test id to pick one
  product card and an ordinary role locator for the button inside it.
- `data-qa.spec.ts`: `test.use({ testIdAttribute: 'data-qa' })` makes `getByTestId` read `data-qa` for that file,
  on the "Custom test attribute" section. The same option in `playwright.config.ts` under `use` would change it for
  the whole project; the course config is shared, so the lecture shows the file-level form and names the config one.

## Commands on camera

```sh
npx playwright test test-id.spec.ts
npx playwright test data-qa.spec.ts
npx playwright test test-id.spec.ts --ui
```

Real results on 2026-12-10: `2 passed`, `1 passed`.

## Deliberate failure

None.

## VERIFY

- Resolved: test ids from `app/web/TESTIDS.md` and the running page: `build-info` ("Build 0.1.0"),
  `product-card-chr-210` (Task chair; only the first three cards have a test id), `data-qa` values `choose-team`
  and `plan-result` ("Team plan chosen" after the click).
- Resolved: default attribute `data-testid` and the config form `use: { testIdAttribute: ... }` from the locators
  guide and the TestOptions API page ("Custom attribute to be used in page.getByTestId()"). The guide also says test
  ids are "not user facing", which is why they come after role, label and text.
- Resolved: the outline VERIFY "which Orderly elements carry `data-testid`" is answered by `app/web/TESTIDS.md`.
