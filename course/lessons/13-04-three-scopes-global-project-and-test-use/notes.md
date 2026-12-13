# 13.4 Three scopes: global, project and `test.use`

- **Type:** demo
- **Playwright:** 1.66.0

## What it demonstrates

NOT BUILT. The outline's real example is "Orderly i18n page: English globally, a German project with its own
`use`, and one describe block that calls `test.use({ locale })` for the right-to-left language", shown in UI mode
with the `lang` attribute of the `html` node in DevTools.

## Commands on camera

None yet: no code exists, so nothing was run.

## Deliberate failure

None.

## VERIFY

- Missing in Orderly (checked 2026-12-12): there is no i18n page and no language switching. `app/SPEC.md` lists
  "i18n (English, German, one right-to-left language)" under "Later slices (design for them, do not build yet)";
  `app/web/src/lib/format.ts` formats with a fixed `en-US` locale; nothing in `app/web/src` reads the browser
  locale or sets `<html lang>`. A `locale` set at any scope would change nothing visible in the app, so a demo
  against the real Orderly cannot show which scope wins.
- What is needed: the i18n slice in Orderly (a page whose text and `lang`/`dir` follow `navigator.language` or the
  `Accept-Language` header, in English, German and one right-to-left language). Then: a config with global
  `use: { locale: 'en-US' }`, a German project with `use: { locale: 'de-DE' }`, a `test.describe` with
  `test.use({ locale: ... })`, and a `test.use({ baseURL: undefined })` reset.
- Already confirmed for when it is built: scopes are global `use`, per-project `use` and per-file/describe
  `test.use({})`; `test.use({ baseURL: undefined })` resets to the config value (test-use-options, research/01
  lines 306-307).
- Open (outline VERIFY): the exact error text when `test.use` is called inside a test body is not captured yet.
