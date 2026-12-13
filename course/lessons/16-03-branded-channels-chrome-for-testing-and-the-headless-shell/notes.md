# 16.3 Branded channels, Chrome for Testing and the headless shell

- **Type:** demo
- **Code:** `channels.config.ts`, `which-chromium.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Which Chromium binary runs a test. `channels.config.ts` has two Desktop Chrome projects: `shell`, the default,
and `new-headless`, which adds `channel: 'chromium'`. `which-chromium.spec.ts` opens Orderly's sign-in page and
logs `browser.version()` and the brands the browser reports in `navigator.userAgentData`. Headless by default,
the `shell` project runs the lightweight headless shell, whose brands include "HeadlessChrome"; the
`new-headless` project runs the full Chromium build in the new headless mode, and that brand is gone. Same
version number, different binary.

## Commands on camera

```sh
npx playwright test -c course/lessons/16-03-branded-channels-chrome-for-testing-and-the-headless-shell/channels.config.ts
```

Real result on 2026-12-13:

```text
Running 2 tests using 1 worker

shell: 160.0.8195.19
  brands: Chromium, HeadlessChrome, Not)A;Brand
  ✓  1 [shell] › …/which-chromium.spec.ts:3:1 › which Chromium runs this test (93ms)
new-headless: 160.0.8195.19
  brands: Not)A;Brand, Chromium
  ✓  2 [new-headless] › …/which-chromium.spec.ts:3:1 › which Chromium runs this test (161ms)

  2 passed (1.3s)
```

A process list taken during a probe run showed `chromium_headless_shell-1259` for `shell` and the full
`chromium-1259` build for `new-headless`.

## Deliberate failure

None.

## VERIFY

- Resolved: headless shell by default, `channel: 'chromium'` for the new headless mode, `--only-shell`, and
  branded `chrome` / `msedge` channels are from https://playwright.dev/docs/browsers; Chrome for Testing builds
  since 1.57 from the release notes.
- Open: branded Chrome and Edge are not installed on the recording machine, so no `msedge` project is run here.
