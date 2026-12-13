# 21.8 WebSocket mocking with `routeWebSocket`

- **Type:** demo
- **Code:** `app/SPEC.md`
- **Playwright:** 1.66.0

NOT DONE (2026-12-12). No lesson code exists yet. `app/SPEC.md` is named only because it is where the missing
feature is listed ("Later slices": "WebSocket order feed"); it is not code for this lecture.

## What it demonstrates

Planned: Orderly's live dashboard opens a WebSocket order feed. `page.routeWebSocket` with `ws.onMessage` and
`ws.send` sends three test orders that the feed shows, asserted with web-first assertions; then
`ws.connectToServer()` passes the real feed through and changes one message; finally `page.on('websocket')` with
`framereceived` for watching only.

## Commands on camera

None yet. Nothing was run.

## Deliberate failure

None.

## VERIFY

- Resolved: Orderly has no WebSocket today: no server route upgrades a connection
  (`app/server/src/routes/`), no page opens a `WebSocket`, and `app/SPEC.md` lists "WebSocket order feed and SSE
  notifications" under later slices. `page.routeWebSocket` only routes WebSockets the page itself creates, so
  there is nothing to route.
- Resolved: research/01-playwright-docs.md (Mock APIs, Network): `page.routeWebSocket(url, ws => { ws.onMessage(...);
  ws.send(...) })`, `ws.connectToServer()` for pass-through, `page.on('websocket')` with `framesent`,
  `framereceived` and `close`. The 1.66 type definitions say only WebSockets created after the call are routed,
  so call it before navigating.
- Open (blocking): build the live dashboard's WebSocket order feed in Orderly, with an accessible list the test can
  assert on.
- Open: read https://playwright.dev/docs/api/class-websocketroute before scripting.
