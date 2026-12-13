# 30.11 The same picture, stretched: remote browsers and sharded CI

- **Type:** demo
- **Code:** `customers.spec.ts`, `orders.spec.ts`, `remote.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Two plain Orderly tests that run unchanged with a local browser (the repo config) or a remote one
(`remote.config.ts`). The remote config keeps the runner, the workers and Orderly on the laptop and moves one box:
`use.connectOptions` points at a Playwright server running in the official `mcr.microsoft.com/playwright:v1.66.0-noble`
container, and `exposeNetwork: '<loopback>'` lets that browser reach Orderly on the laptop's `localhost`. The test
prints `navigator.platform`, so the run itself shows where the browser lives (`Linux x86_64` in the container,
`MacIntel` locally). Then the same suite is split with `--shard=1/2` and `--shard=2/2`, each shard writes a blob
report, and `npx playwright merge-reports` turns them into one HTML report.

## Commands on camera

```sh
docker run -p 127.0.0.1:3000:3000 --rm --init -it --workdir /home/pwuser --user pwuser mcr.microsoft.com/playwright:v1.66.0-noble /bin/sh -c "npx -y playwright@1.66.0 run-server --port 3000 --host 0.0.0.0"
npx playwright test -c course/lessons/30-11-the-same-picture-stretched-remote-browsers-and-sharded-ci/remote.config.ts
PLAYWRIGHT_BLOB_OUTPUT_FILE=all-blob-reports/report-1.zip npx playwright test -c course/lessons/30-11-the-same-picture-stretched-remote-browsers-and-sharded-ci/remote.config.ts --shard=1/2 --reporter=blob
PLAYWRIGHT_BLOB_OUTPUT_FILE=all-blob-reports/report-2.zip npx playwright test -c course/lessons/30-11-the-same-picture-stretched-remote-browsers-and-sharded-ci/remote.config.ts --shard=2/2 --reporter=blob
npx playwright merge-reports --reporter html ./all-blob-reports
npx playwright show-report
```

Port 3000 was taken by another program on the machine used on 2026-12-12, so the container was published on
`127.0.0.1:3301:3000` and the runs set `REMOTE_WS_ENDPOINT=ws://127.0.0.1:3301/` (the config's own variable; it
defaults to `ws://127.0.0.1:3000/`). On camera, use port 3000 if it is free.

Real results on 2026-12-12 (fresh Orderly on port 4100, run under the port lock). The container printed
`Listening on ws://0.0.0.0:3000/`.

```text
Running 2 tests using 2 workers

browser platform: Linux x86_64
  ✓  2 [chromium] › …/orders.spec.ts:4:1 › the orders table loads (134ms)
  ✓  1 [chromium] › …/customers.spec.ts:6:1 › the customers table loads (143ms)

  2 passed (772ms)
```

The shards: `Running 1 test using 1 worker, shard 1 of 2` (customers, `1 passed`), `Running 1 test using 1 worker,
shard 2 of 2` (orders, `1 passed`), `all-blob-reports` held `report-1.zip` and `report-2.zip`, and
`merge-reports` printed `merging reports from …/all-blob-reports`, `extracting: all-blob-reports/report-1.zip`,
`extracting: all-blob-reports/report-2.zip`, `merging events`, `processing test events`, `building final report`,
`finished building report`, and wrote `playwright-report/index.html`.

The same spec files with the repo config (local browser), through `course/tools/verify-lesson.py`:

`Running 2 tests using 2 workers`, `2 passed (866ms)`, VERIFY PASS (2026-12-12).

A local run printed `browser platform: MacIntel`. TODO(recording): the merged HTML report opened with
`npx playwright show-report`.

## Deliberate failure

Only the environment variable, no `exposeNetwork` (do not change any file). Run with the repo config:

```sh
PW_TEST_CONNECT_WS_ENDPOINT=ws://127.0.0.1:3000/ npx playwright test course/lessons/30-11-the-same-picture-stretched-remote-browsers-and-sharded-ci/customers.spec.ts --project=chromium
```

Real output on 2026-12-12 (port 3301 on this machine). Inside the container `localhost` is the container itself, so
even the sign-in call, which `page.request` sends from the remote side, finds nothing on port 4100:

```text
Running 1 test using 1 worker

  ✘  1 [chromium] › …/customers.spec.ts:6:1 › the customers table loads (40ms)

  1) [chromium] › …/customers.spec.ts:6:1 › the customers table loads

    AggregateError: apiRequestContext.post: connect ECONNREFUSED ::1:4100
    connect ECONNREFUSED 127.0.0.1:4100
    Call log:
      - → POST http://localhost:4100/api/auth/login
```

The fix is `exposeNetwork: '<loopback>'` in `connectOptions`, as `remote.config.ts` does.

## VERIFY

- Resolved: the container command, the image tag `v1.66.0-noble`, `run-server`, the warning that the server has no
  authentication, the `127.0.0.1:` port binding and `PW_TEST_CONNECT_WS_ENDPOINT` were read on
  https://playwright.dev/docs/docker on 2026-12-12 (the page now shows 1.66.0). The image was pulled and run here.
- Resolved: `connectOptions` (`wsEndpoint`, `headers`, `timeout`, `exposeNetwork`) on
  https://playwright.dev/docs/api/class-testoptions; the `exposeNetwork` rules, including "`<loopback>` that matches
  local loopback interfaces", on https://playwright.dev/docs/api/class-browsertype (2026-12-12). The same text is in
  the installed 1.66.0 types.
- Resolved (outline VERIFY, fidelity): the BrowserType page says of `connectOverCDP()`: "This connection is
  significantly lower fidelity than the Playwright protocol connection via browserType.connect()". `connect()`
  attaches to a server made by `launchServer` (or `run-server`). `connectOverCDP()` is named, not demonstrated.
- Resolved: sharding, blob reports and `merge-reports --reporter html` from https://playwright.dev/docs/test-sharding
  (research/01). `PLAYWRIGHT_BLOB_OUTPUT_FILE` is the documented blob option (research/01, Reporters); it is used
  because the blob reporter clears its output directory before writing, so two local shards in one `blob-report`
  folder would delete each other.
- Resolved: the PW_TEST_CONNECT_WS_ENDPOINT environment variable alone cannot set `exposeNetwork` in the documented
  API; the runner source (`connectOptionsFromEnv`) also reads an undocumented `PW_TEST_CONNECT_EXPOSE_NETWORK`,
  which the lecture does not use.
- Open: the cloud grids (research/04 sections 3 and 4) are not shown here. The 1.66 `launchOptions` / `allowedHosts`
  for browser-server connections and the new `connectOverCDP()` URLs are not demonstrated.
- Open: a UML deployment diagram for the lecture is to be drawn from `remote.config.ts`.
