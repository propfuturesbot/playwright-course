# 3.5 Clone the course repo, start Orderly, or use GitHub Codespaces

- **Type:** demo
- **Code:** `orderly-is-up.spec.ts`, `app/README.md`, `playwright.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Every learner runs a private copy of the app under test. Clone the course repo, `npm ci` at the root and in
`app/`, then `npm start` in `app/` serves Orderly's API and web app on one port (4100). `GET /api/health` answers
`{"status":"ok","version":"0.1.0"}` and `/login` opens. `orderly-is-up.spec.ts` makes those two checks a test. The
repo's `playwright.config.ts` also starts Orderly by itself (`webServer`), or reuses one already running. The
second half (the same repo in a GitHub Codespace, UI mode through `--ui-host=0.0.0.0`) is not ready: see VERIFY.

## Commands on camera

```sh
git clone <course repo URL>
npm ci
cd app
npm ci
npm start
curl -s http://localhost:4100/api/health
npx playwright test course/lessons/03-05-clone-the-course-repo-start-orderly-or-use-github-codespaces
```

Real output of `npm start` on 2026-12-12. It was started on port 4188 (`PORT=4188`) because other lesson runs
held port 4100; on camera the default prints 4100:

```text
> orderly@0.1.0 start
> node scripts/start.mjs

Orderly is running at http://localhost:4188
API docs: http://localhost:4188/api/docs
Test API and switches: on
```

`curl -s http://localhost:4188/api/health` on that server, 2026-12-12: `{"status":"ok","version":"0.1.0"}`

The lesson test, real result on 2026-12-12 (chromium, `python3 course/tools/verify-lesson.py`, Orderly started
by `webServer` on port 4100):

```text
  ✓  1 [chromium] › …/orderly-is-up.spec.ts:4:1 › the health check answers ok (20ms)
  ✓  2 [chromium] › …/orderly-is-up.spec.ts:13:1 › the sign-in page opens (153ms)

  2 passed (1.7s)

VERIFY PASS
```

## Deliberate failure

None. (Lecture 6.3 shows the real `net::ERR_CONNECTION_REFUSED` run with Orderly stopped.)

## VERIFY

- Resolved (outline VERIFY "port, start commands not final"): port 4100 (env `PORT`), `npm ci` + `npm start` in
  `app/`, Node.js 22 or newer, the same commands on macOS, Windows and Linux (app/README.md). The server listens on
  loopback only unless `HOST=0.0.0.0` is set (app/README.md), which matters in a container.
- Resolved: `GET /api/health` returns `{ status: "ok", version }` with no sign-in (app/SPEC.md); page title
  "Sign in · Orderly" and heading "Sign in" from the running app.
- Resolved: `--ui-host` and `--ui-port` and their security note ("accessible to anyone who can reach this address
  and port") are in research/01 (UI mode page); `npx playwright test --ui-host=0.0.0.0` for Docker and Codespaces.
- Open (blocks the Codespaces half): the repo has no `.devcontainer` folder, and app/README.md has no Docker
  command (the Dockerfile is a later slice in app/SPEC.md). The devcontainer must be built and tested, with
  `HOST=0.0.0.0` for Orderly, before the Codespace part is recorded.
- Open: the course repo's public URL for `git clone` is not fixed in these notes.
- Open: confirm the Codespaces free quota (120 core-hours a month on personal accounts) on recording day.
- TODO(recording): the clone, the start in a terminal, Orderly `/login` in Chrome, the Codespace browser tab.
