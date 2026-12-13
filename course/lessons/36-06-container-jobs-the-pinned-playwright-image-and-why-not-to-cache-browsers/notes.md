# 36.6 Container jobs: the pinned Playwright image, and why not to cache browsers

- **Type:** demo
- **Code:** `playwright.yml`, `in-container.spec.ts`, `package.json`
- **Playwright:** 1.66.0

## What it demonstrates

The job from `playwright.yml` runs inside `mcr.microsoft.com/playwright:v1.66.0-noble` with `options: --user 1001`,
exactly as the container example on https://playwright.dev/docs/ci, so it has no `npx playwright install` step: the
image already holds the browsers and their Linux libraries. The tag is read next to `"@playwright/test": "1.66.0"`
in the repository's `package.json`. The same image run on the laptop proves the point: the two tests pass with no
browser download. Then the package moves without the tag and the browser cannot be found. Caching browsers is
mentioned, not done: the docs say restoring the cache takes about as long as downloading.

## Commands on camera

The CI run itself is Open (see VERIFY). The local equivalent runs the lesson inside the same image. It copies the
repository into the container without `node_modules` (the laptop's packages are built for macOS), installs, and
runs. Orderly starts inside the container on its own port 4100, so the host's port is not touched.

```sh
docker pull mcr.microsoft.com/playwright:v1.66.0-noble
docker run --rm --init --ipc=host -v "$PWD":/src:ro \
  mcr.microsoft.com/playwright:v1.66.0-noble bash -c "
  mkdir /w && cd /src && tar --exclude=node_modules --exclude=.git \
    --exclude=test-results --exclude=playwright-report \
    --exclude=app/.data --exclude=course/video -cf - . | tar -xf - -C /w
  cd /w && npm ci && (cd app && npm ci)
  node -v && npx playwright --version
  CI=1 npx playwright test course/lessons/36-06-*/ --project=chromium"
```

Real result on 2026-12-12 (Docker Desktop on an arm64 Mac, image `v1.66.0-noble` already pulled; npm notices cut):

```text
v26.15.0
Version 1.66.0

Running 2 tests using 1 worker

  ✓  1 [chromium] › …/in-container.spec.ts:5:1 › Orderly answers inside the container (11ms)
  ✓  2 [chromium] › …/in-container.spec.ts:12:1 › the demo admin signs in (152ms)

  2 passed (765ms)
```

No browser was downloaded in the container: `npx playwright install` never ran. The image ships Node 26.

`python3 course/tools/verify-lesson.py course/lessons/36-06-container-jobs-the-pinned-playwright-image-and-why-not-to-cache-browsers` on 2026-12-12 (repository config, chromium):
`2 passed (942ms)`, then `VERIFY PASS`.

## Deliberate failure

"The package moved, the image did not." In the same container command, add one line after `(cd app && npm ci)`
(nothing in the repo changes):

- new text: `npm install --no-save @playwright/test@1.65.0`

Real output on 2026-12-12 (the API test passes, every browser test fails on launch, retried twice because `CI=1`):

```text
Version 1.65.0

Running 2 tests using 1 worker

  ✓  1 [chromium] › …/in-container.spec.ts:5:1 › Orderly answers inside the container (11ms)
  ✘  2 [chromium] › …/in-container.spec.ts:12:1 › the demo admin signs in (0ms)
  ✘  3 [chromium] › …/in-container.spec.ts:12:1 › the demo admin signs in (retry #1) (0ms)
  ✘  4 [chromium] › …/in-container.spec.ts:12:1 › the demo admin signs in (retry #2) (0ms)

    Error: browserType.launch: Executable doesn't exist at /ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux-arm64/chrome-headless-shell
    ╔════════════════════════════════════════════════════════╗
    ║ Looks like Playwright was just updated to 1.65.0.      ║
    ║ Please update docker image as well.                    ║
    ║ -  current: mcr.microsoft.com/playwright:v1.66.0-noble ║
    ║ - required: mcr.microsoft.com/playwright:v1.65.0-noble ║
    ║                                                        ║
    ║ <3 Playwright Team                                     ║
    ╚════════════════════════════════════════════════════════╝

  1 failed
  1 passed (907ms)
```

The outline wants the package bumped above the tag. 1.66.0 is the newest release, so the demo moves it the other
way (down to 1.65.0); the error is the same mismatch and names both tags.

## VERIFY

- Resolved: the container block (`container`, `image: mcr.microsoft.com/playwright:v%%VERSION%%-noble`,
  `options: --user 1001`, no install step) is copied from the GitHub Actions container example in the docs source of
  https://playwright.dev/docs/ci, read on 2026-12-12. The docs source now renders the current version; the research
  file saw the live page still printing `v1.64.1-noble`.
- Resolved: `v1.66.0-noble` exists on MCR (tags list read on 2026-12-12: `v1.66.0`, `-noble`, `-jammy`,
  `-resolute`, plus `-amd64`/`-arm64` variants), was pulled, and ran the lesson green (above).
- Resolved: "Caching browser binaries is not recommended, since the amount of time it takes to restore the cache is
  comparable to the time it takes to download the binaries", and OS dependencies are not cacheable (docs ci page,
  "Caching browsers"). The docs Docker page: pin the image; a mismatch means Playwright cannot find its browsers.
- Resolved: `--init --ipc=host` are the docs' recommended `docker run` flags (research/01, Docker).
- Open: run `playwright.yml` on GitHub Actions and record the log with no browser download; then push a branch that
  changes only `@playwright/test` and record the red run. Never claimed here.
- Open: `--user 1001` was not used in the local run (it ran as root); check on the real runner that `npm ci` works
  as user 1001 in the checked-out workspace.
- Open: action majors (`checkout@v6`, `setup-node@v6`) follow the docs; newer majors exist (research/04 section 8).

## Real run on GitHub Actions

- Real run: https://github.com/propfuturesbot/playwright-course/actions/runs/49126797689 (2026-12-13, `.github/workflows/lesson-36-6-container.yml`, started by hand, runs this folder): success in `mcr.microsoft.com/playwright:v1.66.0-noble` with `--user 1001` (so `npm ci` works as user 1001; resolves the Open item above); steps include "Initialize containers" and no browser install; `2 passed (2.7s)`. Output in `ci-log.txt`. The red mismatch run on a branch is still not done. Recorded by `course/video/captures/36-06`.
