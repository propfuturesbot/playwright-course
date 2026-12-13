# 21.5 Changing a real response with `route.fetch`

- **Type:** demo
- **Code:** `patch-weather.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Patch the real answer instead of writing a full fake. The handler for `**/api/widgets/weather` calls
`route.fetch()` to get Orderly's real response, reads `response.json()`, changes `temperatureC` to 41 and hands it to
the page with `route.fulfill({ response, json })`: the widget shows "41 °C" while the rest of the real payload
("Cloudy in Northbridge") stays. The test also checks that the original value was 18. The second test is the
`body` plus `headers` variant: the condition becomes "Heatwave" and an extra response header `x-patched: yes` is
added on top of the real headers, read back from the delivered response.

## Commands on camera

```sh
npx playwright test patch-weather.spec.ts
npx playwright test patch-weather.spec.ts --ui
```

Real result on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium): `2 passed (927ms)`, VERIFY PASS.
UI mode was not opened here. TODO(recording): Chrome DevTools Network on `/dashboard` with the
`GET /api/widgets/weather` body in the Preview pane, then UI mode with the delivered body.

## Deliberate failure

None.

## VERIFY

- Resolved: https://playwright.dev/docs/mock via research/01-playwright-docs.md (modify responses):
  `const response = await route.fetch(); const json = await response.json(); ...; await route.fulfill({ response,
  json })`. https://playwright.dev/docs/network: `route.fulfill({ response, body, headers: { ...response.headers(),
  ... } })`.
- Resolved: https://playwright.dev/docs/api/class-route read on 2026-12-12: `route.fulfill()` has `response`,
  `json`, `body` and `headers` options; `route.fetch()` exists with `headers`, `method`, `postData`, `url` and more.
- Resolved: from the running app: `GET /api/widgets/weather` answers
  `{ city: 'Northbridge', temperatureC: 18, condition: 'Cloudy', updatedAt }`; the region "Weather" renders
  "<rounded temperature> °C" and "<condition> in <city>".
- Open: the weather widget has no warning state (the outline wants one triggered by a value). The patched value is
  visible, but no special styling follows from it. A warning state in Orderly would make the point stronger.
