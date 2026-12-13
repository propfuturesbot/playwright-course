# 17.1 Browser contexts: the unit of isolation

- **Type:** demo
- **Code:** `fresh-context.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Every test gets a fresh browser context. The first test signs in, opens `/dashboard?consent=ask` (Orderly's
switch that shows its cookie banner), clicks "Accept all" and checks "Dark theme"; it logs `orderly.theme` =
dark from local storage and the `orderly_consent` cookie. The second test starts with no cookies at all, signs in
again, sees the "Cookie consent" banner again and finds no theme in local storage. The third test makes two
contexts in one browser: only the admin context signs in, so the admin page opens the dashboard and the other is
sent to the sign-in page.

## Commands on camera

```sh
npx playwright test
```

Real result on 2026-12-13 (course config, `--project=chromium --workers=1`):

```text
first test: theme dark, cookies orderly_session,orderly_consent
  ✓   8 [chromium] › …/fresh-context.spec.ts:9:1 › one guest: dark theme and the cookie banner (180ms)
second test starts with cookies: []
second test: theme null
  ✓   9 [chromium] › …/fresh-context.spec.ts:27:1 › the next guest gets a fresh room (106ms)
  ✓  10 [chromium] › …/fresh-context.spec.ts:44:1 › two contexts in one browser (155ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved: a fresh context per test, cookies and local storage per context, many cheap contexts in one browser
  are from https://playwright.dev/docs/browser-contexts. The banner switch (`?consent=ask`), cookie
  `orderly_consent` and local-storage key `orderly.theme` are from Orderly's ConsentBanner and ThemeSwitch.
- Open: none.
