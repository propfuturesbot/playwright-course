# 3.1 Node.js and VS Code on Mac and Windows

- **Type:** demo
- **Code:** `check-node.mjs`, `node-version.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Before anything from Playwright is installed, the machine needs a supported Node.js: the latest 22.x, 24.x or
26.x. The lecture installs Node.js and VS Code, opens VS Code on an empty folder with its built-in terminal and
checks the versions. `check-node.mjs` is a plain Node.js script (no Playwright needed) that says whether the
installed Node.js is supported. `node-version.spec.ts` is the same check inside the test suite, so a CI machine
with an old Node.js fails in the first second with a clear message.

## Commands on camera

Real results on 2026-12-12 (macOS):

```sh
node --version
# v22.23.5
npm --version
# 10.9.9
node check-node.mjs
# Node.js v22.23.5: supported
npx playwright test course/lessons/03-01-node-js-and-vs-code-on-mac-and-windows
```

Last command, real result on 2026-12-12 (`python3 course/tools/verify-lesson.py`, chromium):

```text
  ✓  1 [chromium] › course/lessons/03-01-node-js-and-vs-code-on-mac-and-windows/node-version.spec.ts:5:1 › runs on a supported Node.js (2ms)

  1 passed (675ms)

VERIFY PASS
```

TODO(recording): the same `node --version` on a Windows machine; `code --version` (the `code` command is not on
the PATH of the machine these notes were made on, so its output is not recorded here).

## Deliberate failure

Pretend Node.js 22 is no longer supported. Edit `check-node.mjs` (do not commit it):

- old text: `const supported = [22, 24, 26];`
- new text: `const supported = [24, 26];`

Real output on 2026-12-12 (run on a copy of the file), exit code 1:

```text
Node.js v22.23.5: NOT supported
Install one of: 24, 26
```

## VERIFY

- Resolved (outline VERIFY "re-read docs for 1.66 system requirements"): https://playwright.dev/docs/intro read
  on 2026-12-12: "Node.js: latest 22.x, 24.x or 26.x.", "Windows 11+, Windows Server 2019+ or Windows Subsystem
  for Linux (WSL).", "macOS 14 (Sonoma) or later.", "Debian 12 / 13, Ubuntu 22.04 / 24.04 / 26.04 (x86-64 or
  arm64)." Same as research/01 (system requirements, and "Node.js 20 no longer tested" in 1.65).
- Resolved: `process.versions.node`, `process.version` and `process.exitCode` are Node.js built-ins; the script
  ran on Node.js 22.23.5 with the output above.
- Open (outline VERIFY): the install method per system is not chosen or tested here. Pick one (the Node.js
  installer from nodejs.org, or a version manager) for macOS and one for Windows, and record it. TODO(recording):
  the Node.js and VS Code download pages, both installers, VS Code opened on an empty folder, the built-in
  terminal on Mac and on Windows.
