# 25.2 Testing a Chrome extension

- **Type:** demo
- **Code:** `fixtures.ts`, `extension.spec.ts`, `orderly-helper/manifest.json`, `orderly-helper/popup.html`, `orderly-helper/background.js`
- **Playwright:** 1.66.0

## What it demonstrates

A small manifest v3 sample extension, "Orderly helper", lives in the lesson folder. `fixtures.ts` overrides
`context` with `chromium.launchPersistentContext('', { channel: 'chromium', args: [...] })` and the two extension
arguments, and reads `extensionId` from the service worker URL. The tests open the popup page, check the service
worker is running (`worker.evaluate`), and follow the popup's link to Orderly's orders page, which asks for a
sign-in first.

## Commands on camera

```sh
npx playwright test extension.spec.ts
npx playwright test extension.spec.ts --headed
```

Real result on 2026-12-12 (verify-lesson, chromium, headless): `3 passed (1.9s)`. VERIFY PASS. The headed run needs
a person: TODO(recording).

## Deliberate failure

None.

## VERIFY

- Resolved: persistent context only, bundled Chromium, `channel: 'chromium'` for headless, the two `--...-extension`
  arguments, the service worker lookup and `chrome-extension://${extensionId}/popup.html`
  (https://playwright.dev/docs/chrome-extensions, read 2026-12-12; research, Chrome extensions). Manifest v2 dropped
  in 1.55 (release notes).
- Resolved by a real run: right after launch `context.serviceWorkers()` can be empty (a first version failed with
  "Cannot read properties of undefined"), so the worker test asks for the `extensionId` fixture, which waits for
  `'serviceworker'` first.
- Resolved (outline VERIFY): the sample extension is now in the course repo, in this folder.
- Open: MV3 worker suspension after about 30 seconds is narrated only.
