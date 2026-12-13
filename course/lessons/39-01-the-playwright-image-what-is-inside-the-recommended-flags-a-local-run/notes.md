# 39.1 The Playwright image: what is inside, the recommended flags, a local run

- **Type:** demo
- **Code:** `run-in-docker.sh`, `smoke.spec.ts`, `package.json`
- **Playwright:** 1.66.0

## What it demonstrates

Running the Orderly suite inside the official image `mcr.microsoft.com/playwright:v1.66.0-noble`, pinned to the
same version as `@playwright/test` in `package.json`. `run-in-docker.sh` mounts the repository, keeps the laptop's
`node_modules` out of the Linux container (anonymous volumes), runs `npm ci` for the tests and for Orderly, and runs
the lesson's tests; the repo config's `webServer` starts Orderly inside the container. The flags are the docs'
recommended ones: `--init` (no zombie processes) and `--ipc=host` (Chromium does not run out of memory). The second
test records `process.platform` and the browser version as an annotation, so the HTML report shows it ran on Linux.

## Commands on camera

From the repository root (Docker Desktop running):

```sh
./course/lessons/39-01-the-playwright-image-what-is-inside-the-recommended-flags-a-local-run/run-in-docker.sh
npx playwright show-report playwright-report/docker
```

Real result of the first command on 2026-12-12 (image `mcr.microsoft.com/playwright:v1.66.0-noble` already pulled;
`npm ci` output above these lines is cut):

```text
Running 2 tests using 2 workers

  ✓  2 [chromium] › course/lessons/39-01-the-playwright-image-what-is-inside-the-recommended-flags-a-local-run/smoke.spec.ts:6:1 › the sign-in page loads (95ms)
  ✓  1 [chromium] › course/lessons/39-01-the-playwright-image-what-is-inside-the-recommended-flags-a-local-run/smoke.spec.ts:13:1 › the dashboard shows the key numbers (172ms)

  2 passed (1.2s)
```

The container image has Node v26.15.0, npm 11.21.3, runs as `root`, and ships `chromium-1259`,
`chromium_headless_shell-1259`, `firefox-1586`, `webkit-2405` and `ffmpeg-1013` in `/ms-playwright` (checked with
`docker run --rm mcr.microsoft.com/playwright:v1.66.0-noble sh -c 'node --version; npm --version; whoami; ls /ms-playwright'`
on 2026-12-12). `show-report` was not opened here (it needs a person at the browser).
TODO(recording): the HTML report with the "ran on: linux, ..." annotation.

On the laptop the same spec runs with `python3 course/tools/verify-lesson.py <folder>`: `VERIFY PASS` on 2026-12-12 (2 passed (907ms), chromium).

## Deliberate failure

Leave out `--ipc=host` or `--init`? Not staged: the docs say Chromium "can run out of memory and crash" without
`--ipc=host`, which a two-test run will not show reliably. None.

## VERIFY

- Real run: https://github.com/propfuturesbot/playwright-course/actions/runs/49126776931 (2026-12-13), `.github/workflows/lesson-39-1-docker-image.yml`: `run-in-docker.sh` unchanged on a GitHub runner (after building Orderly's web app on the runner): image pulled, `2 passed (1.7s)`, artifact `playwright-report-docker`. Log lines in `ci-run.txt`.
- Resolved (outline VERIFY): the exact command was run with `v1.66.0-noble` on 2026-12-12 (above). The docs page
  for 1.66.0 (`docs/src/docker.md` at tag v1.66.0) now uses the version placeholder, rendered as `v1.66.0-noble`;
  the research file's `v1.64.1` was the older page.
- Resolved: docs text, 1.66.0: "The Playwright package/dependency is not included in the image and should be
  installed separately"; "By default, the Docker image will use the `root` user ... This will disable the Chromium
  sandbox"; root is fine for trusted code (end-to-end tests), a separate user and the seccomp profile for untrusted
  sites; "It is not recommended to use this Docker image to visit untrusted websites"; `--init` avoids zombie
  processes (PID=1), `--ipc=host` because "Without it, Chromium can run out of memory and crash"; Alpine (musl) is
  not supported.
- Resolved: the container does not use the laptop's port 4100 (its own network), so the run needs no lock.
- Resolved: Orderly listens on loopback only by default; inside the container the tests run in the same container,
  so `HOST=0.0.0.0` is not needed.
- Open: the deployment diagram for the video is drawn from `run-in-docker.sh`.
- Open: `npm ci` inside the container prints an `allowScripts` warning for `esbuild` (postinstall not run); Orderly
  started anyway. Say nothing about it on camera unless it shows.
