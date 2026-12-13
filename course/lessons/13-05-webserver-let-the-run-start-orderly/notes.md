# 13.5 `webServer`: let the run start Orderly

- **Type:** demo
- **Code:** `webserver.config.ts`, `health.spec.ts`, `two-servers.config.ts`, `two-servers.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`webserver.config.ts` makes one command start Orderly (`npm start` in `app/`), wait until it is ready, run the
tests and stop it again. Readiness is the `url` (`GET /api/health`), plus a `wait` on Orderly's own log line whose
named group `orderly_url` arrives in the tests as `process.env.ORDERLY_URL`. `name: 'Orderly'` prefixes the
server's log lines, `stdout: 'pipe'` shows them, `reuseExistingServer: !process.env.CI` reuses an Orderly that is
already running on a laptop, and `gracefulShutdown` sends `SIGTERM` (Orderly closes its database) before a kill.
`two-servers.config.ts` shows the array form: two Orderly processes, on 4100 and 4101, both ready before any test.

## Commands on camera

```sh
npx playwright test -c course/lessons/13-05-webserver-let-the-run-start-orderly/webserver.config.ts
npx playwright test -c course/lessons/13-05-webserver-let-the-run-start-orderly/two-servers.config.ts
```

Real result of the first command on 2026-12-12 (nothing running on port 4100 before):

```text
[Orderly]
[Orderly] > orderly@0.1.0 start
[Orderly] > node scripts/start.mjs
[Orderly]
[Orderly] Orderly is running at http://localhost:4100
[Orderly] API docs: http://localhost:4100/api/docs
[Orderly] Test API and switches: on

Running 2 tests using 1 worker

  ✓  1 …/health.spec.ts:3:1 › Orderly answers on /api/health (25ms)
  ✓  2 …/health.spec.ts:9:1 › the wait group became ORDERLY_URL (82ms)

  2 passed (711ms)
```

The same command again, with an Orderly already started by hand (`npm start` in `app/`) on 2026-12-12: no
`[Orderly]` lines, the running server is reused, and the second test skips, because no log line was read, so the
`wait` group never became an environment variable:

```text
Running 2 tests using 1 worker

  ✓  1 …/health.spec.ts:3:1 › Orderly answers on /api/health (21ms)
  -  2 …/health.spec.ts:9:1 › the wait group became ORDERLY_URL

  1 skipped
  1 passed (318ms)
```

The array form on 2026-12-12: `✓ 1 …/two-servers.spec.ts:3:1 › both servers answer (23ms)`, `1 passed (958ms)`.
Its `stdout` is left at the default `ignore`, so no server lines are printed.

(The comment above `url` in `webserver.config.ts` was reworded after these runs; no code changed.)

## Deliberate failure

"`reuseExistingServer: false` with the port taken" (outline question 2). Start Orderly by hand (`npm start` in
`app/`), then run the first command with `CI=1`, which turns `reuseExistingServer` off. Real output on 2026-12-12:

```text
Error: http://localhost:4100/api/health is already used, make sure that nothing is running on the port/url or set reuseExistingServer:true in config.webServer.
```

## VERIFY

- Resolved: `command`, `cwd`, `env`, `gracefulShutdown` (`{ signal: 'SIGTERM', timeout: 500 }`), `name` (log
  prefix, default `[WebServer]`), `reuseExistingServer`, `stdout` (default `"ignore"`), `url` ("must return a 2xx,
  3xx, 400, 401, 402 or 403"), `wait` with named groups into `process.env`; "If both `url` and `wait` are set, the
  server is considered started when at least one condition is met"; the array form with `name` (test-webserver,
  research/01 lines 509-517; the `TestConfigWebServer` doc comments in 1.66.0 `types/test.d.ts`). `port` is not
  used. Release notes: `webServer.wait` (research/01 line 156).
- Resolved: Orderly's log line "Orderly is running at http://localhost:4100" (app/server/src/main.ts, and the
  real run); Orderly stops cleanly on `SIGTERM` (`process.on('SIGTERM', stop)` in main.ts); `PORT` sets the port
  (app/README.md).
- Resolved by a real run: when an existing server is reused, the `wait` groups are not set (second run above).
- Open (outline VERIFY, re-read docs for 1.66): `testProject.webServer` is not shown, as the outline says.
- Open (recording): Orderly /api/health in the browser.
