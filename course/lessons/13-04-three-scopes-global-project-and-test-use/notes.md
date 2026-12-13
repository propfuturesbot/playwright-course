# 13.4 Three scopes: global, project and `test.use`

- **Type:** demo
- **Code:** `scopes.config.ts`, `scopes.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One option, `locale`, set at all three scopes. `scopes.config.ts` sets `locale: 'en-US'` in the global `use`; the
`english` project has no `use` of its own and keeps it, the `german` project overrides it with `de-DE`, and a
`test.describe` in `scopes.spec.ts` calls `test.use({ locale: 'ar-EG' })` for a right-to-left language, which wins
in both projects. Orderly has no i18n page (see VERIFY), so each test opens Orderly's `/login` and asserts what the
browser itself reports: `navigator.language` through `page.evaluate`, and the `Accept-Language` header of the
request it sent to Orderly. Last, a nested describe resets `baseURL` with `test.use({ baseURL: undefined })` and
gets the config value back.

## Commands on camera

```sh
npx playwright test -c course/lessons/13-04-three-scopes-global-project-and-test-use/scopes.config.ts
```

Real result on 2026-12-13 (Orderly already running on 4100, reused):

```text
Running 6 tests using 1 worker

english: en-US, en-US
  ✓  1 [english] › …/scopes.spec.ts:9:1 › the browser speaks the project language (73ms)
english: ar-EG, ar-EG
  ✓  2 [english] › …/scopes.spec.ts:30:3 › right-to-left customers › test.use sets Arabic (58ms)
  ✓  3 [english] › …/scopes.spec.ts:50:5 › a second Orderly › back to the config › baseURL is the config value again (77ms)
german: de-DE, de-DE
  ✓  4 [german] › …/scopes.spec.ts:9:1 › the browser speaks the project language (67ms)
german: ar-EG, ar-EG
  ✓  5 [german] › …/scopes.spec.ts:30:3 › right-to-left customers › test.use sets Arabic (72ms)
  ✓  6 [german] › …/scopes.spec.ts:50:5 › a second Orderly › back to the config › baseURL is the config value again (75ms)

  6 passed (970ms)
```

Under the root `playwright.config.ts` (`npx playwright test course/lessons/13-04-three-scopes-global-project-and-test-use`,
project `chromium`, no `locale` set) the first test skips with "Run it with scopes.config.ts" and the other two
pass: `1 skipped`, `2 passed (483ms)`, 2026-12-13.

## Deliberate failure

Remove the reset in `scopes.spec.ts` (do not commit it), then run the command above with
`--project=english -g "config value"`:

- old text: `    test.use({ baseURL: undefined });`
- new text: (line deleted)

Real output on 2026-12-13:

```text
    Error: expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:4100"
    Received: "http://localhost:4101"
```

## VERIFY

- Resolved: scopes are global `use`, per-project `use` and per-file/describe `test.use({})`;
  `test.use({ baseURL: undefined })` resets to the config value (test-use-options, research/01 lines 306-307), and
  the real runs above (with and without the reset) show it.
- Resolved by a real run on 2026-12-13: `locale` sets both `navigator.language` and the `Accept-Language` header
  Chromium sends to Orderly (`en-US`, `de-DE`, `ar-EG` above).
- Resolved by a real run on 2026-12-13 (outline question 3): `test.use({ locale: 'de-DE' })` inside a test body
  fails the test with this error (a throwaway file, not committed):

  ```text
  Error: Playwright Test did not expect test.use() to be called here.
  Most common reasons include:
  - You are calling test.use() in a configuration file.
  - You are calling test.use() in a file that is imported by the configuration file.
  - You have two different versions of @playwright/test. This usually happens
    when one of the dependencies in your package.json depends on @playwright/test.
  - You are calling test.use() from an async test.describe() block. Only sync ones are supported.
  ```

- Not shown, on purpose: Orderly has no i18n page and no language switching (checked 2026-12-12). `app/SPEC.md`
  lists "i18n (English, German, one right-to-left language)" under "Later slices (design for them, do not build
  yet)", `app/web/src/lib/format.ts` formats with a fixed `en-US`, and nothing sets `<html lang>`. So the outline's
  "i18n page in three languages" and the DevTools `lang` attribute are replaced by what the browser reports; the
  Orderly page text stays English in every run. Do not say on camera that Orderly is translated.
- Open (recording): the outline's UI mode view is replaced by the terminal run of `scopes.config.ts`.
