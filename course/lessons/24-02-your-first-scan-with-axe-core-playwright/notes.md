# 24.2 Your first scan with `@axe-core/playwright`

- **Type:** demo
- **Code:** `package.json`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `package.json` is named only because it shows what is missing; it is not
code for this lecture.

Two things are missing. (1) The `@axe-core/playwright` package is not installed: it is not in the repository's
`package.json` and there is no `node_modules/@axe-core`. Adding it is a package-file change this lesson may not
make. (2) Orderly has no clean accessibility page and no page with planted problems: `app/SPEC.md` lists "clean and
broken accessibility pages" under later slices, and the router (`app/web/src/router.tsx`) has neither.

## What it demonstrates

Planned: `new AxeBuilder({ page }).analyze()` on the clean page with `expect(results.violations).toEqual([])`, the
problems page failing with rule ids and targets in the HTML report, then `withTags(['wcag2a', 'wcag2aa', 'wcag21a',
'wcag21aa'])`, waiting for the UI state before `analyze()`.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: the API to use (`import AxeBuilder from '@axe-core/playwright'`, `analyze()`, `withTags`, wait first)
  is in research/01-playwright-docs.md, Accessibility testing.
- Open: install `@axe-core/playwright` (pin a version) in the repository, and build the two Orderly pages. Then write
  and verify this lesson.
