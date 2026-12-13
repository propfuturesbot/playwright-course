# 21.7 HAR: record real traffic and replay it

- **Type:** demo
- **Code:** `widgets-har.spec.ts`, `tracing-har.spec.ts`, `hars/widgets.har`, `hars/rates-only.har`, `hars/2ea90f2d7f45ac315c2217c256c67fb3d8972dc9.json`
- **Playwright:** 1.66.0

## What it demonstrates

Record the third-party widget calls once, then run offline from the recording. `widgets-har.spec.ts` calls
`page.routeFromHAR(file, { url: '**/api/widgets/**', update })`: with `UPDATE_HAR=1` it records the real rates and
weather answers into `hars/widgets.har`; without it, it replays them. The weather payload file in `hars/` was then
edited (18 became 25), and the replayed widget shows "25 °C", proof that the answer came from the file. The second
test replays `hars/rates-only.har` (recorded with the rates call only) for every widget URL: the weather call is not
in it, so it is aborted and the widget says "Weather is unavailable." `tracing-har.spec.ts` shows the newer
recording API: `context.tracing.startHar(path, { urlFilter })` and `context.tracing.stopHar()`.

## Commands on camera

```sh
UPDATE_HAR=1 npx playwright test widgets-har.spec.ts
npx playwright test widgets-har.spec.ts tracing-har.spec.ts
```

PowerShell for the first line: `$env:UPDATE_HAR="1"; npx playwright test widgets-har.spec.ts`.

Real results on 2026-12-12, chromium, each holding the port-4100 lock:

- Recording (`UPDATE_HAR=1`): `2 passed (934ms)`; it wrote `widgets.har`, `rates-only.har` and two payload files
  (`.json`, named by hash). Then the weather payload was edited by hand.
- Replay (`python3 course/tools/verify-lesson.py`): `3 passed (1.5s)`, VERIFY PASS.

TODO(recording): Chrome DevTools Network showing the live widget calls; the HAR open in the IDE.

## Deliberate failure

None. (Re-recording with `UPDATE_HAR=1` overwrites the edited payload; the replay test then fails on "25 °C" until
the edit is made again. Not run here.)

## VERIFY

- Resolved (outline VERIFY): https://playwright.dev/docs/api/class-tracing read on 2026-12-12:
  `tracing.startHar(path, options)` (v1.60) "Start recording a HAR (HTTP Archive) of network activity in this
  context", options `content` (omit, embed, attach), `mode` (full, minimal), `resourcesDir`, `urlFilter`; the file
  is written by `tracing.stopHar()`.
- Resolved (outline VERIFY): the record sample missing from research/01 was replaced by the 1.66 type definitions
  of `page.routeFromHAR`: `update` ("updates the given HAR with the actual network information instead of serving
  from file", written when the context closes), `url`, `updateContent` (embed, attach), `updateMode` (full, minimal;
  default minimal), `notFound` ("If set to 'abort' any request not found in the HAR file will be aborted", the
  default).
- Resolved: research/01-playwright-docs.md (Mock APIs): "We recommend the `update` option to record HAR file";
  replay matches URL and method strictly; unmatched requests are aborted; edit the payload file and commit it.
- Resolved: the payload files Playwright 1.66 wrote are `.json` here (the docs mention `.txt`; the extension
  follows the content type).
- Open (security, say it on camera): the recorded HAR request headers include a `Cookie: orderly_session=...`
  value. This one is from a throwaway in-memory Orderly that no longer exists, but a HAR from a real system can
  carry live session cookies and tokens; review a HAR before committing it.
