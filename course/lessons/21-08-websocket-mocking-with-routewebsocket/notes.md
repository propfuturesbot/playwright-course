# 21.8 WebSocket mocking with `routeWebSocket`

- **Type:** demo
- **Code:** `live-feed.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Orderly's "Live orders" page (`/playground/live`) opens a WebSocket to `/api/live/orders`, sends
`{"type":"subscribe","channel":"orders"}` and lists every incoming order newest first. The server makes the orders
up, so no two visits see the same feed. The first test routes the socket with `page.routeWebSocket` and no server at
all: `ws.onMessage` waits for the page's subscribe message and `ws.send` answers with "subscribed" and three test
orders, asserted with web-first assertions (status "Feed: Live", three list items, the newest first, "3 orders
received"). The second test calls `ws.connectToServer()`, so the real feed flows, and `server.onMessage` changes
each order's customer to "Changed" before `ws.send` passes it on (page-to-server messages are still forwarded
automatically because `ws.onMessage` is not set). The third test only watches: `page.on('websocket')` with
`framereceived`, and `expect.poll` until the real server has sent "subscribed" and then an order.

## Commands on camera

```sh
npx playwright test course/lessons/21-08-websocket-mocking-with-routewebsocket
```

Real result on 2026-12-13 (chromium, one worker; Orderly from this commit on a free port, because port 4100 was
held by another process; the lesson's paths are the same):

```text
  ✓  1 [chromium] › …/live-feed.spec.ts:20:1 › the feed shows three test orders (142ms)
  ✓  2 [chromium] › …/live-feed.spec.ts:46:1 › the real feed, one message changed (2.4s)
  ✓  3 [chromium] › …/live-feed.spec.ts:65:1 › watch frames without mocking (3.0s)

  3 passed (5.8s)
```

The second and third tests wait for the real feed, which sends one order every 2 seconds
(`ORDERLY_LIVE_INTERVAL_MS`).

## Deliberate failure

None.

## VERIFY

- Resolved: Orderly now has the feed (app commit "Orderly: TOTP second factor, passkeys, WebSocket live feed,
  service worker page, GraphQL"; `app/SPEC.md` "Built: second factor, passkeys, live feed, service worker, GraphQL").
- Resolved: the 1.66 type definitions: `page.routeWebSocket(url, handler)`, `WebSocketRoute.onMessage`, `send`,
  `connectToServer()` returning the server side with its own `onMessage`; only WebSockets created after the call are
  routed, so the route is set before `page.goto`. `page.on('websocket')`, `webSocket.on('framereceived')` with
  `frame.payload`.
- Resolved: the real feed needs the session cookie; `connectToServer()` connects with the page's cookies (test 2
  passed against the real server).
- Open: UI mode and the DevTools WS panel from the outline's "Real on screen" are not part of the recorded run.
