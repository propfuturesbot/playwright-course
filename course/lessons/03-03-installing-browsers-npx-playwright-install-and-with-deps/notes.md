# 3.3 Installing browsers: `npx playwright install` and `--with-deps`

- **Type:** demo
- **Code:** `browsers.spec.ts`, `.github/workflows/ci.yml`
- **Playwright:** 1.66.0

## What it demonstrates

Every Playwright version pins its own browser builds, so after an update the browsers must be installed again.
`npx playwright install --list` shows which builds are on the machine and which Playwright installation uses
each one; `npx playwright install chromium` installs one browser; `--dry-run` shows what would be downloaded and
where. In CI, `npx playwright install --with-deps chromium` (the course repo's workflow) also installs the
operating-system packages the browser needs. `browsers.spec.ts` proves the pinned Chromium launches: Playwright
1.66.0 runs Chromium 160.0.8195.19.

## Commands on camera

Real runs on 2026-12-12 (macOS, Apple silicon):

```sh
npx playwright install --list
npx playwright install chromium
npx playwright install --dry-run chromium
npx playwright test course/lessons/03-03-installing-browsers-npx-playwright-install-and-with-deps
```

`npx playwright install --list` (home folder shown as `~`; a second, older installation is on this machine too,
which is exactly what the command is for):

```text
Playwright version: 1.66.0
  Browsers:
    ~/Library/Caches/ms-playwright/chromium-1259
    ~/Library/Caches/ms-playwright/chromium_headless_shell-1259
    ~/Library/Caches/ms-playwright/ffmpeg-1013
    ~/Library/Caches/ms-playwright/firefox-1586
    ~/Library/Caches/ms-playwright/webkit-2405
  References:
    ~/Documents/playwright-course/node_modules/playwright-core
```

`npx playwright install chromium`: no output, exit code 0 (already installed, nothing to download).

`npx playwright install --dry-run chromium` (first lines):

```text
Chrome for Testing 160.0.8195.19 (playwright chromium v1259)
  Install location:    ~/Library/Caches/ms-playwright/chromium-1259
  Download url:        https://cdn.playwright.dev/builds/cft/160.0.8195.19/mac-arm64/chrome-mac-arm64.zip
```

It also lists FFmpeg (v1013) and Chrome Headless Shell 160.0.8195.19 (v1259).

The lesson test, real result on 2026-12-12 (chromium, `python3 course/tools/verify-lesson.py`):

```text
  ✓  2 [chromium] › …/browsers.spec.ts:5:1 › the pinned Chromium launches (3ms)
  ✓  1 [chromium] › …/browsers.spec.ts:13:1 › it can open Orderly (98ms)

  2 passed (881ms)

VERIFY PASS
```

## Deliberate failure

Not an edit: the browsers are missing. `PLAYWRIGHT_BROWSERS_PATH` points Playwright at an empty folder, which is
what a machine looks like right after `npm install -D @playwright/test@latest`. Real run on 2026-12-12 in the
project scaffolded in lecture 3.2 (`…` is that folder):

```sh
PLAYWRIGHT_BROWSERS_PATH=../empty-browsers npx playwright test --project=chromium
```

```text
    Error: browserType.launch: Executable doesn't exist at …/empty-browsers/chromium_headless_shell-1259/chrome-headless-shell-mac-arm64/chrome-headless-shell
    ╔════════════════════════════════════════════════════════════╗
    ║ Looks like Playwright was just installed or updated.       ║
    ║ Please run the following command to download new browsers: ║
    ║                                                            ║
    ║     npx playwright install                                 ║
    ║                                                            ║
    ║ <3 Playwright Team                                         ║
    ╚════════════════════════════════════════════════════════════╝
```

## VERIFY

- Resolved: install options `--force`, `--with-deps`, `--dry-run`, `--list`, `--only-shell`, `--no-shell`,
  `--no-progress`, `--no-remove` (research/01, CLI page); `--list` shows "browsers from all Playwright
  installations on the machine" (research/01, browsers page); best practices: "install only needed browsers:
  `npx playwright install chromium --with-deps`".
- Resolved: cache folders `~/Library/Caches/ms-playwright` (macOS), `%USERPROFILE%\AppData\Local\ms-playwright`
  (Windows), `~/.cache/ms-playwright` (Linux), and `PLAYWRIGHT_BROWSERS_PATH` (research/01, browsers page). The
  macOS path matches the real `--list` output above.
- Resolved: the course workflow's install step is `npx playwright install --with-deps chromium`
  (`.github/workflows/ci.yml`); headless runs use the separate Chrome Headless Shell build, which is the
  executable named in the failure above.
- Open: `npx playwright install --with-deps` was not run here (what it installs on macOS was not checked).
  Show its effect from the real CI log (ubuntu-latest), where the system packages are installed. TODO(recording): the cache folder in Finder and in Windows Explorer, and
  `npx playwright install --list` on Windows.
