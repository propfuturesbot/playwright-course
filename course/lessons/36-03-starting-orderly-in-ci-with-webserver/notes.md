# 36.3 Starting Orderly in CI with `webServer`

- **Type:** demo
- **Code:** `webserver.config.ts`, `app-is-up.spec.ts`, `playwright.yml`, `playwright.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The job in `playwright.yml` has no "start the app" step and no sleep: `webServer` in the config runs `npm start` in
`app/`, polls `url` (Orderly's `GET /api/health`) until it answers, runs the tests, and stops the server.
`webserver.config.ts` is the block on its own, with `baseURL` beside it so the tests write `/login` and
`/api/health`; the repository's `playwright.config.ts`, which the workflow runs, has the same `command`, `cwd`, `env`, `url` and
`reuseExistingServer`.
`reuseExistingServer: !process.env.CI` reuses a running Orderly on a laptop and refuses one on CI. `stdout: 'pipe'`
puts Orderly's own start-up lines in the log, so the order "server, then tests" is visible. `port` is named only as
deprecated in favour of `url`.

## Commands on camera

```sh
npx playwright test -c course/lessons/36-03-starting-orderly-in-ci-with-webserver/webserver.config.ts
CI=1 npx playwright test -c course/lessons/36-03-starting-orderly-in-ci-with-webserver/webserver.config.ts
```

Real results on 2026-12-12. Both runs print the same; with `CI=1` nothing else may hold port 4100, because
`reuseExistingServer` is then `false`:

```text
[WebServer] > node scripts/start.mjs
[WebServer] 
[WebServer] Orderly is running at http://localhost:4100
[WebServer] API docs: http://localhost:4100/api/docs
[WebServer] Test API and switches: on

Running 2 tests using 1 worker

  ✓  1 [chromium] › …/app-is-up.spec.ts:5:1 › the health check answers (14ms)
  ✓  2 [chromium] › …/app-is-up.spec.ts:11:1 › the sign-in page is served (89ms)

  2 passed (754ms)
```

The server's lines come first, then the tests: `stdout: 'pipe'` makes that order visible.

`python3 course/tools/verify-lesson.py course/lessons/36-03-starting-orderly-in-ci-with-webserver` on 2026-12-12 (repository config, chromium):
`2 passed (839ms)`, then `VERIFY PASS`.

## Deliberate failure

A wrong `url`. Edit `webserver.config.ts` (do not commit it), then run the `CI=1` command again:

- old text: `    url: 'http://localhost:4100/api/health',` and `    timeout: 60_000,`
- new text: `    url: 'http://localhost:4100/api/healthz',` and `    timeout: 10_000,` (shorter, so the camera does not wait
  a minute)

Real output on 2026-12-12, on a temporary copy of the config. Orderly starts fine, but `/api/healthz` never gives a
"ready" status (it is not an Orderly route), so Playwright keeps asking until the timeout and runs no test:

```text
[WebServer] > orderly@0.1.0 start
[WebServer] > node scripts/start.mjs
[WebServer] 
[WebServer] Orderly is running at http://localhost:4100
[WebServer] API docs: http://localhost:4100/api/docs
[WebServer] Test API and switches: on
Error: Timed out waiting 10000ms from config.webServer.
```

## VERIFY

- Resolved: every `webServer` property used (`command`, `cwd`, `env`, `url`, `reuseExistingServer`, `timeout`,
  `stdout`) is in the property table of https://playwright.dev/docs/test-webserver (docs source read 2026-12-12):
  `url` must return "a 2xx, 3xx, 400, 401, 402, or 403 status code"; `timeout` "Defaults to 60000"; `stdout`
  defaults to `"ignore"`; `port` is "**Deprecated**. Use `url` instead."; with `reuseExistingServer: false` it
  "will throw if an existing process is listening".
- Resolved: `wait` (interview question 3): "Consider command started only when given output has been produced";
  with both `url` and `wait`, "the server is considered started when at least one of the conditions is met".
- Resolved: `GET /api/health` answers `{ status: "ok", version }` with no sign-in (app/README.md, and the green runs).
- Open: the real Actions log showing the server start and then the tests. Not run here. TODO(recording).

## Real run on GitHub Actions

- Real run: https://github.com/propfuturesbot/playwright-course/actions/runs/49126788377 (2026-12-13, `.github/workflows/lesson-36-3-webserver.yml`, started by hand, runs `webserver.config.ts`): success. The log (`ci-log.txt`, from `gh`) shows `[WebServer]` lines first (Orderly builds its web app, then "Orderly is running at http://localhost:4100"), then `2 passed (2.6s)`. Recorded by `course/video/captures/36-03`.
