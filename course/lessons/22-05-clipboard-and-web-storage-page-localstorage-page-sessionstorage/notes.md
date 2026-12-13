# 22.5 Clipboard and web storage: `page.localStorage`, `page.sessionStorage`

- **Type:** demo
- **Code:** `clipboard-and-storage.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

With `clipboard-read` and `clipboard-write` granted, a click on Orderly's "Copy email" is read back from the
clipboard with `navigator.clipboard.readText()`. Then the stored preference: `page.localStorage.setItem
('orderly.theme', 'dark')`, a reload, and the "Dark theme" radio is checked; `getItem` reads it back. Last,
`page.sessionStorage.setItem` / `items()`, and `context.storageState()` proves the point of the interview
question: local storage is saved in the state, session storage is not.

## Commands on camera

```sh
npx playwright test clipboard-and-storage.spec.ts
npx playwright test clipboard-and-storage.spec.ts --ui
```

Real result on 2026-12-12 (verify-lesson, chromium, headless): `3 passed (950ms)`. VERIFY PASS.

## Deliberate failure

None.

## VERIFY

- Resolved: `WebStorage` in the installed 1.66.0 types: `clear()`, `getItem(name)`, `items()` (returns
  `{ name, value }[]`), `removeItem(name)`, `setItem(name, value)`; `page.localStorage` and `page.sessionStorage`
  (release notes 1.61 in research/01-playwright-docs.md).
- Resolved (outline VERIFY): clipboard permission names `'clipboard-read'` and `'clipboard-write'` are in the
  permission list of `browserContext.grantPermissions` in the installed types; reading back with
  `navigator.clipboard.readText()` worked in the real headless run.
- Resolved: Orderly keeps the theme in `localStorage['orderly.theme']` (`app/web/src/lib/theme.ts`); the radio is
  "Dark theme" in the "Colour theme" group (real page).
- Resolved: session storage is not persisted by Playwright (research, Authentication); the real `storageState()`
  contained `orderly.theme` but not the session value.
- Open: the 1.62 note "clipboard isolated from the OS in headless mode" is from the release notes only; the API page
  https://playwright.dev/docs/api/class-webstorage was not opened.
