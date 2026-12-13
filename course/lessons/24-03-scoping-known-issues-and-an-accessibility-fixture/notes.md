# 24.3 Scoping, known issues and an accessibility fixture

- **Type:** demo
- **Code:** `package.json`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `package.json` is named only because it shows what is missing; it is not
code for this lecture.

The same blockers as 24.2: `@axe-core/playwright` is not installed in the repository, and Orderly has no page
with planted accessibility problems (`app/SPEC.md`, later slices). The order form's HTML `<dialog>` ("Place order?")
exists and could be the `include` target once the package is installed.

## What it demonstrates

Planned: `include` for the open "Place order?" dialog, `exclude` for one element, `disableRules` for one rule id,
a fingerprint of rule id and targets with `toMatchSnapshot`, `testInfo.attach` for the full results, and a
`makeAxeBuilder` fixture with shared tags.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: `include`, `exclude`, `disableRules`, the fingerprint recipe, the "fragile" warning about snapshotting
  the whole violations array, and the `makeAxeBuilder` fixture are in research/01-playwright-docs.md.
- Resolved: the order form's confirm dialog is a real `<dialog>` named "Place order?" with a "Place order" button
  (used in 25.6).
- Open: install `@axe-core/playwright`; build the planted-problems page; then write and verify.
