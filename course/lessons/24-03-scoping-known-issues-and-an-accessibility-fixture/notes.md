# 24.3 Scoping, known issues and an accessibility fixture

- **Type:** demo
- **Code:** `axe-test.ts`, `scoped-scan.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`axe-test.ts` is a fixture, `makeAxeBuilder`, that returns an `AxeBuilder` with the shared WCAG tags
(`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`); every test of `scoped-scan.spec.ts` uses it:

- The order form's open "Place order?" dialog, scanned alone with `include('dialog')`: no violations.
- The known issue from 24.2 (rule `label-content-name-mismatch` on the shop's cart link, `.store-cart`), handled
  two ways: `exclude('.store-cart')` skips that one element and checks the rest of the page; `disableRules(
  ['label-content-name-mismatch'])` switches the rule off for the whole page. Both pass.
- The docs' fingerprint recipe: only rule ids and targets of the shop's violations, compared with
  `toMatchSnapshot('shop-a11y.json')`; any new violation changes the fingerprint and fails the test. The full
  results go into the report with `testInfo.attach('accessibility-scan-results', ...)`.

The snapshot holds only `[{ "rule": "label-content-name-mismatch", "targets": [[".store-cart"]] }]`, so the darwin
and linux copies are the same file.

## Commands on camera

```sh
npx playwright test course/lessons/24-03-scoping-known-issues-and-an-accessibility-fixture
```

Real result on 2026-12-13 (fresh Orderly, seed 2026-01-15): `4 passed`. Before the snapshot existed, the
fingerprint test failed with "A snapshot doesn't exist" and wrote it (`--update-snapshots=missing`).

## Deliberate failure

None.

## VERIFY

- Resolved: `include`, `exclude`, `disableRules`, the fingerprint recipe, the "fragile" warning about snapshotting
  the whole violations array, `testInfo.attach` and the `makeAxeBuilder` fixture are in
  research/01-playwright-docs.md (Accessibility testing).
- Resolved: the dialog is a real `<dialog>` named "Place order?"; a real scan of it on 2026-12-13 found no
  violations.
- Not shown: "a new planted issue still fails" (outline). No issue was planted; the narration says what a new
  violation would do, from the docs.
