# 13.3 A tour of the `use` options

- **Type:** demo
- **Code:** `use-drawers.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The `use` options in their drawers, each one proved by a real run. `test.use` sets two emulation options
(`locale: 'de-DE'`, a 1024 by 700 `viewport`) and one network option (`extraHTTPHeaders`). The first test logs
the basic `baseURL` fixture, then reads `navigator.language`, `page.viewportSize()` and the custom header on the
real request. The second test asks for the "other" drawer's fixtures `actionTimeout`, `navigationTimeout` and
`headless` and checks that both timeouts are 0 (no timeout). The third test makes its own context with
`browser.newContext()` and shows it still gets the German locale and the viewport: contexts made from the
runner's `browser` fixture inherit `use`.

## Commands on camera

```sh
npx playwright test
```

Real result on 2026-12-13 (course config, `--project=chromium --workers=1`):

```text
basic: baseURL is http://localhost:4100
emulation: de-DE { width: 1024, height: 700 }
network: x-orderly-suite is course
  ✓   1 [chromium] › …/use-drawers.spec.ts:12:1 › the drawers reach the page (107ms)
other: action 0, navigation 0, headless true
  ✓   2 [chromium] › …/use-drawers.spec.ts:32:1 › the other drawer: timeouts and headless (0ms)
own context: de-DE { width: 1024, height: 700 }
  ✓   3 [chromium] › …/use-drawers.spec.ts:44:1 › a context from the browser fixture inherits use (87ms)
```

## Deliberate failure

None.

## VERIFY

- Resolved: the five groups and their members, the 0 defaults of `actionTimeout` and `navigationTimeout`, and
  context inheritance are from https://playwright.dev/docs/test-use-options and the TestOptions page; the run
  above confirms the defaults and the inheritance in 1.66.0.
- Open: the recording drawer (`trace`, `screenshot`, `video`) is not set here, because the recorded run wraps
  the config with its own video settings.
