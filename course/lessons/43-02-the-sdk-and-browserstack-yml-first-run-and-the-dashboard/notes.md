# 43.2 The SDK and `browserstack.yml`: first run and the dashboard

- **Type:** demo
- **Code:** `browserstack.yml`, `bs.config.ts`, `todo.spec.ts`, `browserstack-ci.yml`, `.github/workflows/lesson-43-2-browserstack.yml`
- **Playwright:** 1.66.0 (the BrowserStack runs use 1.65.2, see below)

Written 2026-12-13 now that a BrowserStack account exists. Not yet run: needs the credentials below.

## What it demonstrates

The BrowserStack SDK (`browserstack-node-sdk`) wraps the normal test command: `npx browserstack-node-sdk playwright
test`. Everything vendor-specific sits in `browserstack.yml`: `projectName`, `buildName`, `buildIdentifier`,
`framework: playwright`, two `platforms` (Windows 11 Chrome and macOS Sequoia `playwright-webkit`),
`parallelsPerPlatform`, `browserstackLocal: false`, `testObservability`. The test and `bs.config.ts` contain nothing
BrowserStack-specific. The test opens a public page, so this first run needs no tunnel (Orderly comes in 43.3).

Playwright version: BrowserStack's list (read 2026-12-13 on
https://www.browserstack.com/docs/automate/playwright/browsers-and-os) ends at 1.65; the course is on 1.66.0, and
BrowserStack picks the server version from the client's. So the workflow runs
`npm install --no-save @playwright/test@1.65.2 browserstack-node-sdk@1.81.7` after `npm ci`: the runs use
Playwright 1.65.2, and `package.json` stays on 1.66.0. Neither package is added to `package.json`.

Credentials: the SDK reads `BROWSERSTACK_USERNAME` and `BROWSERSTACK_ACCESS_KEY` from the environment (the official
sample's `browserstack.yml` says so), so `userName` / `accessKey` are left out of the file. `BROWSERSTACK_CONFIG_FILE`
points the SDK at this lesson's yml (the SDK reads that variable; found in `browserstack-node-sdk` 1.81.7's code).

`browserstack-ci.yml` and `.github/workflows/lesson-43-2-browserstack.yml` are identical; only `workflow_dispatch`.

## Setup (owner, once)

Repository secrets `BROWSERSTACK_USERNAME` and `BROWSERSTACK_ACCESS_KEY` (BrowserStack: Account > Access keys).

## Commands on camera

```sh
gh workflow run lesson-43-2-browserstack.yml
# locally (your own shell holds the two variables):
npm install --no-save @playwright/test@1.65.2 browserstack-node-sdk@1.81.7
BROWSERSTACK_CONFIG_FILE=course/lessons/43-02-the-sdk-and-browserstack-yml-first-run-and-the-dashboard/browserstack.yml npx browserstack-node-sdk playwright test --config=course/lessons/43-02-the-sdk-and-browserstack-yml-first-run-and-the-dashboard/bs.config.ts
npm ci   # back to Playwright 1.66.0 afterwards
```

Real result on 2026-12-13, GitHub run 49123450586 (success, 1 m 6 s). One test, two platforms, two BrowserStack
sessions, both marked passed by the SDK (`markSessionStatusViaRestApi ... status=passed name=todo.spec.ts - add a
to-do item`, twice):

```text
  2 passed (21.5s)
info: View build on BrowserStack dashboard: https://automate.browserstack.com/dashboard/v2/builds/<build id>
```

The session video and logs are opened in the dashboard on recording day.

Local without an account on 2026-12-13: `browserstack-node-sdk` 1.81.7 installs and `npx browserstack-node-sdk
--help` lists the `playwright` command. Nothing was sent to BrowserStack.

## Deliberate failure

None.

## VERIFY

- Resolved: yml keys from the official sample repository `browserstack/node-js-playwright-browserstack` (branch
  `tra`) and the SDK's own `browserstack.yml.sample` (1.81.7, Android entry `deviceName` / `browserName` /
  `osVersion`); the run command and `--config=` from the sample's `package.json`.
- Resolved: the workflow parses as YAML with `workflow_dispatch` only; `tsc`, ESLint, `npm run lint:lessons` pass.
- Resolved (run 49123450586): macOS Sequoia `playwright-webkit` and Windows 11 Chrome both ran with the 1.65.2
  client.
- Open: trial minutes are few: record in one take.
