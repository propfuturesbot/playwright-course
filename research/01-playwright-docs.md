# Playwright official docs inventory (Node.js / TypeScript)

Research date: 2026-12-10. Every item below comes from a page fetched that day (playwright.dev, plus the GitHub/npm sources named where used). Nothing was filled in from memory; gaps are marked UNVERIFIED in section 8.

How it was gathered: the sitemap (https://playwright.dev/sitemap.xml) and the sidebar of https://playwright.dev/docs/intro gave the page list. All 74 `/docs/*` guide pages, all 74 `/docs/api/class-*` pages, all 32 `/mcp/*` pages and all 23 `/agent-cli/*` pages returned HTTP 200 and were converted to text. Guide, MCP and agent-cli pages were read in full. API class pages were indexed mechanically (member headings, deprecation labels) and spot-read for specific questions, not read end to end.

Contents
1. Current version
2. Release-notes digest (1.66 back to 1.54)
3. Docs sidebar (page list)
4. Feature inventory, one section per docs page
5. API class list
6. Playwright MCP, playwright-cli, Test Agents
7. Things that are easy to get wrong / changed recently
8. Pages not fetched, and UNVERIFIED items

---

## 1. Current version

| What | Value | Source |
|---|---|---|
| Version the docs site documents (top of release notes, `docs-version-stable`) | **1.65** | https://playwright.dev/docs/release-notes |
| 1.65.0 published | 2026-11-05 (patches: 1.65.1 on 2026-11-13, 1.65.2 on 2026-12-01) | https://registry.npmjs.org/@playwright/test (`time` field), https://github.com/microsoft/playwright/releases |
| npm `latest` dist-tag | **1.66.0**, published 2026-12-10 (GitHub release v1.66.0 published 2026-12-10T20:33Z) | same npm registry URL; https://api.github.com/repos/microsoft/playwright/releases |
| npm `next` / `beta` tags | `1.66.0-alpha-2026-12-10` / `1.66.0-beta-...` | npm registry |

Important: 1.66.0 was released on the research day, a few hours before the fetch. At fetch time playwright.dev had NOT been updated: both https://playwright.dev/docs/release-notes and https://playwright.dev/docs/next/release-notes still started at "Version 1.65", and the guide pages did not contain the 1.66 features. The release-notes page itself carries no dates; all dates here are npm publish dates. Sections 4 to 6 therefore describe the docs as of 1.65 (some guide pages still pin `v1.64.1` in Docker/CI snippets). Re-fetch the docs before recording lectures on 1.66 features.

Release dates of recent minors (npm): 1.54.0 2025-07-10, 1.55.0 2025-08-20, 1.56.0 2025-10-06, 1.57.0 2025-11-25, 1.58.0 2026-01-23, 1.59.0 2026-04-01, 1.60.0 2026-05-11, 1.61.0 2026-06-15, 1.62.0 2026-07-24, 1.63.0 2026-09-04, 1.64.0 2026-10-07, 1.65.0 2026-11-05, 1.66.0 2026-12-10.

Supported runtime stated by the docs (intro page + 1.65 notes): Node.js 22, 24 or 26 (Node 20 no longer tested as of 1.65; Node 18 deprecated in 1.54; Node 16 removed in 1.54).

---

## 2. Release-notes digest

Source for 1.65 to 1.54: https://playwright.dev/docs/release-notes. Source for 1.66: GitHub release body of v1.66.0 (https://github.com/microsoft/playwright/releases/tag/v1.66.0), because playwright.dev did not list it yet.

### 1.66 (2026-12-10) — from GitHub release, NOT yet on playwright.dev
- Conditional retries: `testConfig.retries`, `testProject.retries` and `retries` in `test.describe.configure()` accept a list of rules, e.g. `retries: [{ count: 1 }, { count: 3, condition: /Target crashed|worker process exited unexpectedly/ }]`. The largest matching `count` applies; the latest failed attempt decides which rules match.
- New `retryStrategy: 'deferred'`: retries are queued after tests that have not run yet and can run in parallel (unlike `'isolated'`).
- Project-specific web servers: `testProject.webServer` starts only when that project (or a dependent) is selected. Starts after `globalSetup`, stops before `globalTeardown`, so not available in those hooks.
- `testOptions.locateOnlyVisible` (also a `browser.newContext` / browserType option): locators find only visible elements; `first()`, `last()`, `nth()` select among visible elements; explicit visibility filters win.
- `browserType.connectOverCDP()` accepts `extension://chrome` (Playwright Extension; `extension://chrome/Profile 1`) and `remote-debugging://msedge` URLs, with optional `userDataDir` query parameter.
- `screencast.start({ path: 'video.mp4' })` records AV1 in MP4, Chromium only, no external FFmpeg; `quality` does not apply. `.webm` (VP9) works in every browser.
- New APIs: `launchOptions` and `allowedHosts` for browser-server connections; `background` option to open a page without bringing it to front; `getByLabel()` supports form-associated custom elements; JUnit reporter `addFileAttribute` and `fileRoot`; `fullProject.workers`, `fullProject.webServer`, `testInfo.locks`.
- HTML report and Trace Viewer: "Blink" mode alternating expected/actual screenshots.
- Breaking: `locator.waitForFunction()` awaits a promise returned by the predicate (async predicate resolving `false` keeps waiting; rejection fails the call).
- Breaking: aria snapshots include `[required]`; `<option>`/`<optgroup>` accessible names use `label`. AI-mode snapshots shorten link URLs relative to base URI and add `/baseURI` on iframe nodes.
- Breaking: cookies added with a `url` use the RFC 6265 default path without the final slash (`/api`, not `/api/`).
- `npx playwright install chrome` works on Linux arm64.
- Browsers: Chromium 160.0.8195.19, Firefox 162.0, WebKit 27.2 (tested against Chrome 159, Edge 159).

### 1.65 (2026-11-05; 1.65.1 2026-11-13; 1.65.2 2026-12-01)
- Bun: test runner runs under Bun with `bunx --bun playwright test` (CI-tested on Bun 1.4.3, Linux). Limits: no watch mode, UI mode does not re-run on change, `--only-changed` does not follow imports, `--tsconfig` and tsconfig JSX options ignored, no custom ESM loaders, no async stack frames, step titles lose the class name (`click` not `locator.click`), test console output missing from trace/UI mode.
- New `failures` reporter (failures and successful retries as they happen, then a summary). New `onlyFailures` option for `html`, `json`, `junit` reporters.
- Built-in `-exclusive-` lock: `test('...', { lock: '-exclusive-' }, ...)` runs only when no other test is running.
- `test.skip()`, `test.fixme()`, `test.fail()`, `test.slow()` accept a description only: `test.skip('Not implemented yet')`.
- `PLAYWRIGHT_TRANSFORM_CACHE_DIR` env var.
- New APIs: `timeout` and `signal` in `cdpSession.send()`; `testRun.mode()` in `reporter.preprocess()`.
- Breaking: TypeScript class fields follow `useDefineForClassFields` from tsconfig (on for ES2022+ targets and when `target` is unset). A field initializer that reads a constructor parameter property (`readonly submit = this.page.getByRole(...)` with `constructor(private readonly page: Page)`) now throws. Fix: initialize in the constructor or set `"useDefineForClassFields": false`.
- Breaking: actions (`click`, `check`, `tap`, `fill`, `clear`, `selectOption`) wait for the element to be not `inert`.
- Breaking: a sharded run fails with "No tests found" when nothing matches across all shards (`--pass-with-no-tests` to allow).
- Breaking: cookie matching follows RFC 6265 in `browserContext.cookies()` / `apiRequestContext.cookies()`.
- Breaking: proxy credentials are no longer sent to websites; use `httpCredentials` for site auth.
- Breaking: unrendered text (unslotted, inside closed `<details>`) is excluded from accessible names and aria snapshots (affects `getByRole` with name, `ariaSnapshot`, `toMatchAriaSnapshot`).
- Breaking: string / `URLSearchParams` `params` in APIRequestContext are appended to the URL's existing query instead of replacing it.
- Breaking: `.css`, `.less`, `.scss` imports in tests load as empty modules, so the file must exist.
- Breaking: blob reporter again clears its output directory before writing (1.64 kept other reports).
- Breaking: CommonJS test locations point to the start of the callee (`a.spec.ts:3:7`).
- Node.js 20 no longer tested; use 22, 24 or 26. Docker images ship Node.js 26.
- Browsers: Chromium 158.0.8127.18, Firefox 159.0, WebKit 27.2 (Chrome 157, Edge 156). 1.65.1 fixed a decorator regression with `useDefineForClassFields: false` and Bun column offsets; 1.65.2 was a dependency bump.

### 1.64 (2026-10-07)
- WebMCP: `page.webmcp` / `frame.webmcp` (`tools()`, `callTool(name, args)`), needs `--enable-features=WebMCP`. Playwright MCP exposes page tools as `webmcp_<tool>` (`--no-webmcp` to opt out); `playwright-cli webmcp-list` / `webmcp-call`.
- Video: `fps` option in `testOptions.video`, `recordVideo`, `screencast.start()` (Firefox/WebKit cap at 25); `style` option (CSS for `point`, `highlight`, `title`) replaces deprecated `fontSize`; cursor stays visible; VP9 instead of VP8.
- `testProject.default: false` keeps a project out of the default run; `--project="*"` runs all.
- `--shuffle [seed]` random test order, seed printed for reproduction.
- `test.describe.configure({ lock: 'user-settings' })`.
- `expect: { toHaveScreenshot: { type: 'webp' } }` stores unnamed screenshots as WebP.
- `locator.within(parent)`; relative locators (`nth`, `first`) resolve per parent.
- `page.getByRef()` (aria refs like `e2` from `'ai'`-mode `ariaSnapshot`); `includeShadow` in `page.content()`; `signCount` for virtual credentials; `fullConfig.filteredProjects`; `apiRequestContext.addCookies()`, `.cookies()`, `.clearCookies()`.
- Breaking: device descriptors now forward `screen` (opt out with `screen: undefined`).
- Breaking: JSX in tests follows tsconfig (`jsx`, `jsxFactory`, `jsxFragmentFactory`, `jsxImportSource`), default automatic runtime.
- Breaking: `--update-snapshots=missing` now passes the run; the no-flag mode is named `'default'` (writes missing snapshots and fails).
- Breaking: elements inside hidden iframes count as hidden.
- Browsers: Chromium 156.0.8078.4, Firefox 157.0, WebKit 27.2.

### 1.63 (2026-09-04)
- Test locks: `test('...', { lock: 'user-settings' }, ...)`; multiple locks; `test.describe` accepts `lock`. Tests sharing a lock never run concurrently across files, workers and projects.
- `page.frameLocator()` / `frame.frameLocator()` with no selector searches any frame in the subtree.
- `locator.visible()` is the recommended replacement for `:visible`.
- `test.step(title, body, { subtitle, params })`; `testStep.subtitle`, `testStep.params`.
- `trace: { mode: 'on', snapshots: { dom: true, aria: true, screen: true } }`; "Display Aria" mode in trace viewer.
- `httpCredentials` accepts an array; `opfs` option in storage state; `dialogclosed` events; `locator.ariaSnapshotJSON()` / `page.ariaSnapshotJSON()`; typed `request.get<User>(...)`.
- Standalone `testOptions.reducedMotion`, `forcedColors`, `contrast`.
- `--add-reporter`; `omitTags` reporter option; `npx playwright install --no-remove`; `npx playwright codegen --http-credentials`.
- New `perfetto` reporter; HTML report step duration waterfall.
- `@playwright/experimental-ct-react`, `-ct-react17`, `-ct-vue` will no longer be updated; migrate to the stories model. Ubuntu 20.04 dropped. Linux arm64 gets Chrome for Testing.
- Browsers: Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6.

### 1.62 (2026-07-24)
- New component testing model: stories + gallery; `mount('components/Expandable/Stateful')` returns a Locator with `update(props)` / `unmount()`.
- `signal: AbortSignal` option on most operations and web-first assertions (does not disable the default timeout).
- WebP screenshots: `toHaveScreenshot('homepage.webp')`, `page.screenshot({ path: 'x.webp', quality: 50 })`, `type: 'webp'`.
- `reporter.preprocess({ config, suite, testRun })` with `testRun.skip(test)` etc.
- `retryStrategy: 'isolated'` (default `'immediate'`).
- `credentials` option in storage state (passkeys); action option `scroll: 'auto' | 'none'`; `apiResponse.timing()`; `locator.waitForFunction()`; functions as `evaluate` and `addInitScript` arguments.
- Playwright bundles MCP and CLI: `npx playwright mcp`, `npx playwright cli`.
- HTML reporter `mergeFiles: true`.
- Clipboard isolated from the OS in headless mode. Debian 11 dropped.
- Browsers: Chromium 151.0.7922.34, Firefox 153.0, WebKit 26.5.

### 1.61 (2026-06-15)
- WebAuthn passkeys: `browserContext.credentials` (`create()`, `install()`, `get()`).
- Web Storage: `page.localStorage`, `page.sessionStorage` (`setItem`, `getItem`, `items`).
- `apiResponse.securityDetails()`, `apiResponse.serverAddr()`; `artifactsDir` in `connectOverCDP()`; `cursor` in `screencast.showActions()`; `timestamp` in `onFrame`.
- `video` supports the same modes as `trace`: adds `'on-all-retries'`, `'retain-on-first-failure'`, `'retain-on-failure-and-retries'`.
- `expect.soft.poll(...)`; `fullConfig.argv`; `fullConfig.failOnFlakyTests`; `testInfo.errors` splits `AggregateError`; `-G` shorthand for `--grep-invert`.
- Ubuntu 26.04 supported; HAR and traces include WebSocket requests.
- Browsers: Chromium 149.0.7827.55, Firefox 151.0, WebKit 26.5.

### 1.60 (2026-05-11)
- `tracing.startHar()` / `tracing.stopHar()` (returns a Disposable; `await using`).
- `locator.drop({ files | data })` for external drag-and-drop.
- `expect(page).toMatchAriaSnapshot()`; `boxes` option on `ariaSnapshot()`.
- `test.abort(message)` from a fixture, hook or route handler.
- `browser.on('context')`; BrowserContext mirrors page events (`download`, `frameattached`, `framedetached`, `framenavigated`, `pageclose`, `pageload`).
- `description` option in `getByRole()`; `pseudo` option in `toHaveCSS()`; `style` in `locator.highlight()`, `page.hideHighlight()`; `webSocketRoute.protocols()`; `noDefaults` in `connectOverCDP()`; `webError.location()`; `consoleMessage.location()` `line`/`column` (`lineNumber`/`columnNumber` deprecated); `testInfoError.errorContext`; `{testFileBaseName}` token in `snapshotPathTemplate`.
- Runner errors when config overrides a non-option fixture; rejects `workers: 0` or negative.
- `npx playwright show-report` accepts `.zip`.
- Breaking (removed): `Locator.ariaRef()`, `handle` option on `exposeBinding`, `logger` option on `connect`/`connectOverCDP`, context options `videosPath` / `videoSize`.
- Browsers: Chromium 148.0.7778.96, Firefox 150.0.2, WebKit 26.4.

### 1.59 (2026-04-01)
- `page.screencast`: `start({ path, onFrame, size })`, `stop()`, `showActions()`, `hideActions()`, `showChapter()`, `showOverlay()`, `showOverlays()`, `hideOverlays()`. Config: `video: { mode: 'on', show: { actions: { position }, test: { position } } }`.
- `browser.bind('my-session', { workspaceDir })` / `browser.unbind()`; `playwright-cli attach my-session`; `@playwright/mcp --endpoint=my-session`; `playwright-cli show` dashboard; `PLAYWRIGHT_DASHBOARD=1`.
- `npx playwright test --debug=cli`; `npx playwright trace open|actions|action|snapshot|close` for agents.
- `await using` support (async disposables) for pages, routes, init scripts.
- `page.ariaSnapshot()`; `depth` and `mode` in `locator.ariaSnapshot()`; `locator.normalize()`; `page.pickLocator()` / `page.cancelPickLocator()`.
- `browserContext.setStorageState()`; `page.clearConsoleMessages()`, `page.clearPageErrors()`; `filter` in `page.consoleMessages()` / `page.pageErrors()`; `consoleMessage.timestamp()`; `browserContext.debugger`; `browserContext.isClosed()`; `request.existingResponse()`; `response.httpVersion()`; `live` in `tracing.start()`; `artifactsDir` in `launch()`.
- Trace mode `'retain-on-failure-and-retries'`. UI mode "only tests affected by source changes".
- Breaking: WebKit dropped on macOS 14; `@playwright/experimental-ct-svelte` removed; `junit` distinguishes `<failure>` and `<error>`.
- Browsers: Chromium 147.0.7727.15, Firefox 148.0.2, WebKit 26.4.

### 1.58 (2026-01-23)
- HTML report Speedboard gets a Timeline for merged reports; UI mode / trace viewer 'system' theme, Cmd/Ctrl+F search in editors, formatted JSON responses.
- `isLocal` option in `connectOverCDP()`.
- Breaking (removed): `_react` and `_vue` selectors, `:light` suffix, `devtools` launch option (use `args: ['--auto-open-devtools-for-tabs']`), WebKit on macOS 13.
- Browsers: Chromium 145.0.7632.6, Firefox 146.0.1, WebKit 26.0.

### 1.57 (2025-11-25)
- HTML reporter "Speedboard" tab (tests sorted by slowness).
- Chrome for Testing builds replace Chromium (headed `chrome`, headless `chrome-headless-shell`); Arm64 Linux stayed on Chromium until 1.63.
- `webServer.wait: { stdout: /Listening on port (?<my_server_port>\d+)/ }`; named groups exported as env vars (`MY_SERVER_PORT`).
- Breaking: `page.accessibility` removed (use Axe).
- `testConfig.tag`; `worker.on('console')`; `locator.description()`; `steps` option in `click()` / `dragTo()`; Service Worker network requests reported and routable (Chromium; opt out `PLAYWRIGHT_DISABLE_SERVICE_WORKER_NETWORK`, `PLAYWRIGHT_DISABLE_SERVICE_WORKER_CONSOLE`).
- Docker images moved to Node.js 24.
- Browsers: Chromium 143.0.7499.4, Firefox 144.0.2, WebKit 26.0.

### 1.56 (2025-10-06)
- Playwright Test Agents (planner, generator, healer): `npx playwright init-agents --loop=vscode|claude|opencode`.
- `page.consoleMessages()`, `page.pageErrors()`, `page.requests()`; `--test-list`, `--test-list-invert`.
- HTML reporter option to disable "Copy prompt"; merge-files option in HTML reporter and UI mode; UI mode update-snapshots and single-worker options.
- Breaking: `browserContext.on('backgroundpage')` deprecated and never emitted; `backgroundPages()` returns an empty list.
- Aria snapshots include `input` `placeholder`; `PLAYWRIGHT_TEST` env var in workers.
- Browsers: Chromium 141.0.7390.37, Firefox 142.0.1, WebKit 26.0.

### 1.55 (2025-08-20)
- `testStepInfo.titlePath`; codegen can auto-generate `toBeVisible()` assertions (setting in the Codegen UI).
- Breaking: Chromium extension manifest v2 dropped. Debian 13 supported.

### 1.54 (2025-07-10)
- Cookie `partitionKey`; HTML reporter `noSnippets`; `location` on test annotations; `--user-data-dir` for `codegen` and other commands.
- `-gv` removed from `npx playwright test`; `npx playwright open` no longer opens the recorder.
- Node.js 16 removed, Node.js 18 deprecated.

Older versions (1.53 down to 1.7) are on the same page and were not digested here.

---

## 3. Docs sidebar (Node.js flavour), all fetched

Sidebar links rendered on https://playwright.dev/docs/intro plus pages only present in the sitemap (marked *):

`intro`, `writing-tests`, `codegen-intro`, `running-tests`, `trace-viewer-intro`, `ci-intro`, `getting-started-vscode`, `getting-started-mcp`*, `getting-started-cli`*, `test-agents`, `test-annotations`, `test-cli`, `test-configuration`, `test-use-options`, `emulation`, `test-fixtures`, `test-global-setup-teardown`, `test-parallel`, `test-parameterize`, `test-projects`, `test-reporters`, `test-retries`, `test-sharding`, `test-timeouts`, `test-typescript`, `test-ui-mode`, `test-webserver`, `test-assertions`, `test-snapshots`, `aria-snapshots`, `best-practices`, `library`, `accessibility-testing`, `actionability`, `api-testing`, `auth`, `clock`, `codegen`, `debug`, `dialogs`, `downloads`, `evaluating`, `events`, `extensibility`, `frames`, `handles`, `browser-contexts`, `input`, `locators`, `other-locators`, `mock`, `mock-browser-apis`, `navigations`, `network`, `pages`, `pom`, `screenshots`, `service-workers`, `touch-events`, `trace-viewer`, `videos`, `webview2`, `chrome-extensions`, `test-components`, `browsers`, `ci`*, `docker`, `selenium-grid`*, `canary-releases`, `languages`, `protractor`, `puppeteer`*, `testing-library`*, `release-notes`, and `api/class-playwright` (API reference).

There is no separate "test runners migration" page for Node.js in the sitemap; the migration pages are `protractor`, `puppeteer` and `testing-library`. Two further doc sets live outside `/docs/`: `/mcp/*` (32 pages) and `/agent-cli/*` (23 pages); see section 6.

---

## 4. Feature inventory (one section per docs page)

Each section: URL, the concrete features the page teaches, then a `Flags:` line for anything the page marks deprecated, experimental, discouraged or warns about. Where a guide page lags the release notes, that is stated rather than patched.

## 4a. Getting started and Playwright Test (part 1)

### Installation
URL: https://playwright.dev/docs/intro
- Install/scaffold: `npm init playwright@latest`, `yarn create playwright`, `pnpm create playwright`; can be re-run later, "does not overwrite existing tests".
- Prompts: TypeScript or JavaScript (default TypeScript); tests folder name (default `tests`, or `e2e` if `tests` already exists); add a GitHub Actions workflow; install Playwright browsers (default yes).
- Scaffold: `playwright.config.ts`, `package.json`, lock file, `tests/example.spec.ts` (page lists only these; no `tests-examples/` folder is mentioned).
- Run: `npx playwright test` / `yarn playwright test` / `pnpm exec playwright test`. By default tests run headless, in parallel, across Chromium, Firefox and WebKit.
- Tips: `--headed`, `--project=chromium`, one file `npx playwright test tests/example.spec.ts`, `--ui`.
- HTML report: `npx playwright show-report`; auto-opens only when failures occur; filterable by browser, passed, failed, skipped, flaky.
- UI Mode: `npx playwright test --ui` (watch mode, live step view, time travel debugging).
- Update: `npm install -D @playwright/test@latest` then `npx playwright install --with-deps`; version check `npx playwright --version`.
- System requirements: Node.js latest 22.x, 24.x or 26.x; Windows 11+, Windows Server 2019+ or WSL; macOS 14 (Sonoma) or later; Debian 12 / 13, Ubuntu 22.04 / 24.04 / 26.04 (x86-64 or arm64).
- Alternative install path: VS Code extension.
Flags: none marked deprecated/experimental. Note Node 20 and Node 18 are NOT in the supported list.

### Writing tests
URL: https://playwright.dev/docs/writing-tests
- `import { test, expect } from '@playwright/test'`; `test('title', async ({ page }) => {...})`.
- Navigation: `page.goto()` — "Playwright waits for the page to reach the load state before continuing".
- Locators + auto-waiting: `page.getByRole('link', { name: 'Get started' }).click()`; Playwright waits for actionability before each action.
- Basic actions table: `locator.check()`, `locator.click()`, `locator.uncheck()`, `locator.hover()`, `locator.fill()`, `locator.focus()`, `locator.press()`, `locator.setInputFiles()`, `locator.selectOption()`.
- Async (auto-retrying) assertions table: `toBeChecked()`, `toBeEnabled()`, `toBeVisible()`, `toContainText()`, `toHaveAttribute()`, `toHaveCount()`, `toHaveText()`, `toHaveValue()`, `expect(page).toHaveTitle()`, `expect(page).toHaveURL()`.
- Generic synchronous matchers (no `await`): `toEqual`, `toContain`, `toBeTruthy`.
- Test isolation: each test gets a fresh `page` in its own BrowserContext ("equivalent to a brand new browser profile").
- Hooks: `test.describe`, `test.beforeEach`, `test.afterEach`, `test.beforeAll`, `test.afterAll` (beforeAll/afterAll run "once per worker").
- Note: add `// @ts-check` at the top of JS test files in VS Code for type checking.
Flags: none.

### Generating tests (Codegen intro)
URL: https://playwright.dev/docs/codegen-intro
- `npx playwright codegen demo.playwright.dev/todomvc` — URL is optional; opens a browser window plus the Playwright Inspector.
- Locator priority in generated code: role, text, and test id locators; generator refines the locator when multiple elements match.
- Record actions (click, fill) by interacting with the page.
- Record assertions via toolbar: `'assert visibility'`, `'assert text'`, `'assert value'`.
- Inspector buttons: `'record'` (stop), `'copy'`, `'clear'`.
- Generating locators: stop recording, `'Pick Locator'` button, hover/click element, edit in the locator playground, copy.
- Emulation in codegen: viewports, devices, color schemes, geolocation, language, timezone; can preserve authenticated state (details in the Test Generator guide).
Flags: none.

### Running and debugging tests
URL: https://playwright.dev/docs/running-tests
- `npx playwright test` — runs all tests on all configured projects, headless, in parallel.
- `--ui` (UI Mode, "highly recommended"), `--headed`.
- `--project webkit`; repeat the flag for several: `--project webkit --project firefox`.
- Filter by file: `npx playwright test landing-page.spec.ts`; by directories: `tests/todo-page/ tests/landing-page/`; by filename keywords: `npx playwright test landing login`.
- Filter by title: `-g "add a todo item"`.
- `--last-failed`; failed list stored in `<outputDir>/.last-run.json`; override with `--last-failed-file=<path>` or env `PLAYWRIGHT_LAST_RUN_OUTPUT_FILE`.
- Debug: `--debug` (opens browser + Playwright Inspector, step over / play); `npx playwright test example.spec.ts --debug`; by line: `npx playwright test example.spec.ts:10 --debug`.
- Pick Locator / Copy Locator in UI Mode and in the Inspector; locator playground.
- Reports: `npx playwright show-report`; HTML report opens automatically if some tests failed.
- VS Code extension: run via green triangle / testing sidebar.
Flags: none.

### Trace viewer (intro)
URL: https://playwright.dev/docs/trace-viewer-intro
- Default scaffolded config: `trace: 'on-first-retry'` with `retries: process.env.CI ? 2 : 0` — traces recorded on the first retry only (not the first run, not the second retry).
- Output is a `trace.zip` per test.
- Force tracing locally: `npx playwright test --trace on`.
- Guidance: traces are normally for CI; locally use UI Mode instead.
- Open: `npx playwright show-report`, click the trace icon next to the test file name, or the `'Traces'` tab in the test detail view.
- Trace content: actions + timeline hover, before/after page state, log, source, network, errors, console; DOM snapshot is interactive and can be inspected with browser DevTools.
Flags: none.

### Setting up CI (intro)
URL: https://playwright.dev/docs/ci-intro
- Generated workflow `.github/workflows/playwright.yml`: triggers on `push` and `pull_request` to `main, master`; `runs-on: ubuntu-latest`.
- Steps as shown today: `actions/checkout@v6`, `actions/setup-node@v6` with `node-version: lts/*`, `npm ci`, `npx playwright install --with-deps`, `npx playwright test`, `actions/upload-artifact@v5` with `if: ${{ !cancelled() }}`, `name: playwright-report`, `path: playwright-report/`, `retention-days: 30`.
- The workflow does NOT set a job-level `timeout-minutes`; the page says to set `globalTimeout: 60 * 60 * 1000` in config instead ("so that the reporters still produce a report").
- Viewing logs in the Actions tab; downloading the `playwright-report` artifact (zip).
- Viewing a downloaded report needs a web server: `npx playwright show-report name-of-my-extracted-playwright-report`.
- Viewing the trace from the served report (trace icon).
- Publishing the report on the web: Azure Storage static website + `azcopy cp --recursive "./playwright-report/*" ...`; secrets `AZCOPY_SPA_APPLICATION_ID`, `AZCOPY_SPA_CLIENT_SECRET`, `AZCOPY_TENANT_ID`; env `AZCOPY_AUTO_LOGIN_TYPE: SPN`.
- "Properly handling Secrets": traces, HTML reports and console logs can contain credentials/tokens/source; upload only to trusted artifact stores or encrypt.
Flags: note — the Azure upload step does not work for PRs from forks (no access to secrets).

### VS Code
URL: https://playwright.dev/docs/getting-started-vscode
- Install the official Microsoft "Playwright" extension; Command Palette → `Test: Install Playwright`; choose browsers; optional GitHub Actions workflow.
- Testing sidebar / Test Explorer + Playwright sidebar (projects, tools, settings).
- Run single test (play icon), file, or all; select projects (browsers) via checkboxes; `Show Browser` option for headed runs.
- Debug: breakpoints + right-click → `Debug Test`; live locator highlighting when clicking a locator in code with Show Browsers on; inline error messages with call log.
- "Fix with AI": sparkle icon next to an error gives a Copilot fix suggestion.
- `Show Trace Viewer` option opens the trace after the test finishes.
- CodeGen in VS Code: `Record new`, `Record at cursor`, `Pick locator`.
- Advanced: project dependencies (setup tests visible/runnable in Test Explorer); Global Setup/teardown can be triggered manually from the sidebar; multiple configs switch via gear icon.
Flags: none.

### Configuration
URL: https://playwright.dev/docs/test-configuration
- `defineConfig`, `devices` from `@playwright/test`; "test runner options are top-level, do not put them into the `use` section".
- Basic options: `testDir`, `fullyParallel`, `forbidOnly: !!process.env.CI`, `retries: process.env.CI ? 2 : 0`, `workers: process.env.CI ? 1 : undefined` (also accepts percentage e.g. `'50%'`), `globalTimeout: 60 * 60 * 1000`, `reporter: 'html'`, `use: { baseURL, trace: 'on-first-retry' }`, `projects`, `webServer: { command, url, reuseExistingServer: !process.env.CI }`.
- `globalTimeout` now appears in the basic example: "Limit the whole test run, so that it fails with a report instead of hanging".
- Filtering: `testIgnore`, `testMatch`; default match `**/*.@(spec|test).?(c|m)[jt]s?(x)`.
- Advanced: `outputDir` (`test-results`), `globalSetup`, `globalTeardown`, `timeout` (30 seconds default; includes test function, fixtures, and beforeEach hooks).
- Expect options: `expect.timeout` (5 seconds default), `expect.toHaveScreenshot.maxDiffPixels`, `expect.toMatchSnapshot.maxDiffPixelRatio`.
Flags: none.

### Configuration (use)
URL: https://playwright.dev/docs/test-use-options
- Basic: `baseURL`, `storageState`.
- Emulation: `colorScheme` (`'light'`/`'dark'`), `contrast` (`'no-preference'`/`'more'`), `forcedColors` (`'active'`/`'none'`), `geolocation`, `locale`, `permissions`, `reducedMotion` (`'reduce'`/`'no-preference'`), `timezoneId`, `viewport`.
- Network: `acceptDownloads` (default `true`), `clientCertificates`, `extraHTTPHeaders`, `httpCredentials`, `ignoreHTTPSErrors`, `offline`, `proxy` (`server`, `bypass`), `serviceWorkers` (default `'allow'`).
- Recording: `screenshot` (`'off'`, `'on'`, `'only-on-failure'`), `trace`, `video`; output goes to the test output dir, typically `test-results`.
- Trace modes (full table): `'off'`, `'on'`, `'retain-on-failure'`, `'retain-on-first-failure'`, `'retain-on-failure-and-retries'`, `'on-first-retry'`, `'on-all-retries'` — table of what is recorded/kept per mode with `retries: 2`.
- Video modes: "supports the same set of modes as `trace`" (same 7 modes, same table).
- Other: `actionTimeout` (default `0`, no timeout), `browserName` (default `chromium`), `bypassCSP` (default `false`), `channel` (`chrome`, `chrome-beta`, `msedge`, `msedge-beta`), `headless` (default `true`), `navigationTimeout` (default `0`), `testIdAttribute`.
- Pass-through: `launchOptions` (e.g. `slowMo`), `contextOptions`, `connectOptions`.
- Explicit context creation: every context created through the runner's Playwright instance (built-in `browser` fixture, separately launched browser, `browserType.launchPersistentContext()`, same-instance `playwright-core` import) inherits `use` context options; explicit options win.
- Scopes: global `use`, per-project `use`, per-file/describe `test.use({})`.
- Reset an option: `test.use({ baseURL: undefined })` resets to config value; fully unset with `baseURL: [async ({}, use) => use(undefined), { scope: 'test' }]`.
Flags: none marked deprecated. The short "Options include" sentence for `trace`/`video` lists only 4 modes but the tables on the same page list 7.

### Annotations
URL: https://playwright.dev/docs/test-annotations
- Built-ins: `test.skip()` (not run), `test.fail()` (run, must fail), `test.fixme()` (not run), `test.slow()` (triples the timeout).
- `test.only(...)` focus.
- Conditional: `test.skip(browserName === 'firefox', 'Still working on it')`; group-level callback `test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium only!')` inside `test.describe`.
- `test.fixme(isMobile, '...')` inside `test.beforeEach` to avoid running the hook body.
- Tags: details object `{ tag: '@fast' }` or `{ tag: ['@slow', '@vrt'] }` on `test` / `test.describe`, or `@`-token in the title; tags must start with `@`.
- Filtering: `--grep @fast`, `--grep-invert @fast`, OR `--grep "@fast|@slow"` (PowerShell `--grep --% "@fast^|@slow"`, Batch `"@fast^|@slow"`), AND via lookaheads `--grep "(?=.*@fast)(?=.*@slow)"`; also `testConfig.grep`, `testProject.grep`.
- Custom annotations: `{ annotation: { type: 'issue', description: '...' } }` or an array; HTML reporter shows all annotations except those whose `type` starts with `_`.
- Runtime annotations: `test.info().annotations.push({ type, description })`.
- Grouping: `test.describe('name', () => {...})`.
Flags: none. NOTE: this page does not show the description-only form `test.skip('reason')` inside a test body that the 1.65 release notes announce (UNVERIFIED on this page; see release notes).

### Command line
URL: https://playwright.dev/docs/test-cli
- `npx playwright test [options] [test-filter...]`; non-option args are regexes matched against the full file path; `my-spec.ts:42` runs test at a line; `npx playwright --help` is the authoritative list.
- All `test` options: `--add-reporter <reporter>` (adds to configured reporters instead of replacing); `-c, --config <file>`; `--debug [mode]` (mode `inspector` default or `cli`; shortcut for `PWDEBUG=1` + `--timeout=0 --max-failures=1 --headed --workers=1`); `--fail-on-flaky-tests`; `--forbid-only`; `--fully-parallel`; `--global-timeout <timeout>`; `-g, --grep <grep>`; `-G, --grep-invert <grep>`; `--headed`; `--ignore-snapshots`; `-j, --workers <workers>` (number or percentage; default 50%); `--last-failed`; `--last-failed-file <file>` (default `<outputDir>/.last-run.json`; env `PLAYWRIGHT_LAST_RUN_OUTPUT_FILE`); `--list`; `--max-failures <N>` / `-x`; `--no-deps`; `--output <dir>` (default `test-results`); `--only-changed [ref]` (Git only; default all uncommitted changes); `--pass-with-no-tests`; `--project <project-name...>` (supports `*` wildcard); `--quiet`; `--repeat-each <N>`; `--reporter <reporter>` (comma-separated; `dot`, `line`, `list`, `failures`, ...; default `list` locally and `dot` on CI); `--retries <retries>`; `--run-agents <mode>` (`missing`, `all`, `none`; default `none`; "Run agents to generate the code for `page.perform`"); `--shard <shard>` (`current/all`, 1-based, e.g. `3/5`); `--shuffle [seed]`; `--test-list <file>`; `--test-list-invert <file>`; `--timeout <timeout>` (default 30 seconds); `--trace <mode>` (`on`, `off`, `on-first-retry`, `on-all-retries`, `retain-on-failure`, `retain-on-first-failure`, `retain-on-failure-and-retries`); `--tsconfig <path>`; `--ui`; `--ui-host <host>`; `--ui-port <port>` (0 = any free port; host/port opens UI in a browser tab); `-u, --update-snapshots [mode]` (`all`, `changed`, `missing`, `none`, `default`; no flag = `default`, flag without value = `changed`); `--update-source-method <method>` (`patch` default, `3way`, `overwrite`).
- `--shuffle`: test files shuffled, individual tests too in parallel mode; serial suites keep order; seed printed at start, pass it to reproduce.
- Test list file format (for `--test-list` / `--test-list-invert`): lines like `path/to/example.spec.ts`, `[chromium] › path/to/example.spec.ts`, `file › suite › test`; `›` or `>` separators; comments with `#`; line/column numbers ignored.
- `npx playwright show-report [report] [options]`: `--host <host>` (default localhost), `--port <port>` (default 9323).
- `npx playwright install [options] [browser...]`, `npx playwright install-deps [options] [browser...]`, `npx playwright uninstall`. Install options: `--force`, `--with-deps`, `--dry-run`, `--list`, `--only-shell`, `--no-shell`, `--no-progress`, `--no-remove`. `install-deps --dry-run` (Linux: simulates apt-get, non-zero exit if packages missing; Windows: prints command).
- `npx playwright codegen [options] [url]`: `-b, --browser <name>`, `-o, --output <file>`, `--target <language>` (`javascript`, `playwright-test`, `python`, ...), `--test-id-attribute <attr>`.
- `npx playwright show-trace [options] [trace]`: `-b, --browser <name>`, `-h, --host <host>`, `-p, --port <port>`; accepts `trace.zip` or a directory; with no arg loads traces via UI.
- `npx playwright merge-reports [options] <blob dir>`: `-c, --config <file>`, `--reporter <reporter>` (`list`, `line`, `dot`, `failures`, `json`, `junit`, `null`, `github`, `html`, `blob`, `perfetto`).
- `npx playwright clear-cache`; transpiled test files live in the system temp dir; override with env `PLAYWRIGHT_TRANSFORM_CACHE_DIR`.
Flags: security note — `show-trace --port` lets other users on the machine open the trace; `--host=0.0.0.0` exposes it to the network. `--run-agents` / `page.perform` refer to test-agents (see that page). `-gv` is not listed (only `-G`).

### Emulation
URL: https://playwright.dev/docs/emulation
- Device registry: `devices['Desktop Chrome']`, `devices['iPhone 13']` spread into project `use` (Test) or `browser.newContext({...iphone13})` (Library).
- Note: pre-configured devices assume a platform ("Desktop Chrome" gives a Windows user agent); unset with `userAgent: undefined` to use the host platform's.
- `viewport` (define AFTER spreading `devices`), `page.setViewportSize()`, `deviceScaleFactor` for high-DPI.
- `isMobile` (meta viewport + touch events; define after spreading devices).
- `locale`, `timezoneId` via config / `test.use` / `browser.newContext`; affects the browser only — set runner timezone with the `TZ` env var.
- `permissions: ['notifications']`; `context.grantPermissions([...], { origin })`; `browserContext.clearPermissions()`.
- `geolocation` + `permissions: ['geolocation']`; `context.setGeolocation()` (applies to all pages in the context).
- `colorScheme` (`'light'`, `'dark'`, `'no-preference'`); `page.emulateMedia({ colorScheme })`, `page.emulateMedia({ media: 'print' })`.
- Standalone options `reducedMotion` (`'reduce'`/`'no-preference'`), `forcedColors` (`'active'`/`'none'`), `contrast` (`'more'`/`'no-preference'`) in `use`, `test.use`, `newContext`, and `page.emulateMedia`.
- `userAgent`, `offline: true`, `javaScriptEnabled: false`.
Flags: note — offline emulation does not affect WebRTC traffic (established `RTCPeerConnection`s keep working); test WebRTC loss outside the browser (stop TURN server / OS firewall).

### Fixtures
URL: https://playwright.dev/docs/test-fixtures
- Built-in fixtures table: `page` (Page), `context` (BrowserContext), `browser` (Browser, shared across tests), `browserName` (string), `request` (APIRequestContext, isolated per test).
- Custom fixtures: `base.extend<MyFixtures>({ todoPage: async ({ page }, use) => { ...; await use(todoPage); ...teardown } })`; re-export `expect`; fixture names must start with a letter or underscore and contain only letters, numbers, underscores.
- Advantages over hooks listed: encapsulated setup+teardown, reusable, on-demand, composable, flexible, simplify grouping.
- Overriding fixtures: override `page` (e.g. auto-`goto(baseURL)`), override `storageState` fixture.
- Worker-scoped fixtures: tuple syntax `[async ({ browser }, use, workerInfo) => {...}, { scope: 'worker' }]`; types as second generic `base.extend<{}, { account: Account }>`; `workerInfo.workerIndex`; worker fixtures get their own timeout equal to the test timeout.
- Automatic fixtures: `{ auto: true }`; example uses `testInfo.status !== testInfo.expectedStatus`, `testInfo.outputPath('logs.txt')`, `testInfo.attachments.push(...)`.
- Fixture timeout: `{ timeout: 60000 }`.
- Option fixtures: `defaultItem: ['Something nice', { option: true }]`; typed config `defineConfig<MyOptions>({ projects: [{ use: { defaultItem } }] })`; array option values must be wrapped: `persons: [actualPersons, { scope: 'test' }]`; reset with `undefined`.
- Execution order rules: dependencies set up first / torn down last; non-auto fixtures are lazy; test-scoped torn down after each test, worker-scoped at worker shutdown; auto worker fixtures set up before `beforeAll`; full worked ordering example.
- `mergeTests(dbTest, a11yTest)` to combine fixtures from multiple modules.
- Box fixtures: `{ box: true }` hides the fixture step from UI mode / trace / reports; `box: 'self'` hides only the fixture itself but keeps inner steps.
- Custom fixture title: `{ title: 'my fixture' }`.
- Global `beforeEach/afterEach` via `{ auto: true }` fixture; global `beforeAll/afterAll` via `{ scope: 'worker', auto: true }` fixture (`test.info().workerIndex`).
Flags: none.

### Global setup and teardown
URL: https://playwright.dev/docs/test-global-setup-teardown
- Two approaches; Project Dependencies is "the recommended approach"; comparison table: HTML report visibility, trace recording, fixtures, browser management via `browser` fixture, parallelism/retries, config options like `headless`/`testIdAttribute` — all supported with dependencies, not with `globalSetup`.
- Option 1: setup project `{ name: 'setup db', testMatch: /global\.setup\.ts/ }`; dependent project `dependencies: ['setup db']`; setup written as a normal test: `import { test as setup } from '@playwright/test'`.
- Teardown: `teardown: 'cleanup db'` on the setup project + a project matching `/global\.teardown\.ts/`; runs after all dependent projects.
- Test filtering: `--grep`/`--grep-invert`, `--shard`, location filters and `test.only()` select primary tests; their dependencies still run; `--no-deps` ignores dependencies and teardowns.
- Option 2: `globalSetup: require.resolve('./global-setup')`, `globalTeardown`; file exports a single function taking `FullConfig`; `globalSetup` may return a function used as teardown.
- Example: `config.projects[0].use` → `baseURL`, `storageState`; `chromium.launch()`; `page.context().storageState({ path })`.
- Passing data to tests via `process.env` (strings / `JSON.stringify`).
- Capturing a trace during global setup: manual `context.tracing.start({ screenshots: true, snapshots: true })` / `context.tracing.stop({ path })` in `try...catch`.
Flags: `globalSetup`/`globalTeardown` — note: "lack some features… Consider using project dependencies instead".

### Parallelism
URL: https://playwright.dev/docs/test-parallel
- Default: test files run in parallel; tests within a file run in order in the same worker.
- Workers are OS processes, each with its own browser; cannot communicate; a worker is always shut down after a test failure.
- Limit workers: `--workers 4` / `workers: process.env.CI ? 2 : undefined`; disable with `workers: 1` or `--workers=1`.
- `test.describe.configure({ mode: 'parallel' })`; `fullyParallel: true` in config or per project; parallel tests run in separate workers and each runs `beforeAll`/`afterAll` for itself.
- Serial: `test.describe.configure({ mode: 'serial' })` — on failure subsequent tests are skipped; group retried together.
- Test locks: `test('...', { lock: 'user-settings' }, ...)`; multiple `{ lock: ['database', 'external-api'] }`; on `test.describe()`; `test.describe.configure({ lock: 'user-settings' })` (repeated calls add locks). Locks work across files, workers and projects; acquired before the test starts, released when it finishes.
- Built-in `'-exclusive-'` lock: test runs only when no other tests are running.
- Opt out of fully parallel: `test.describe.configure({ mode: 'default' })`.
- Avoiding shared state: unique ids from `testInfo.testId`; unique file paths with `testInfo.outputPath()`; keep tests independent.
- `--shard=2/3`; `maxFailures` / `--max-failures=10`.
- Worker ids: `process.env.TEST_WORKER_INDEX`, `process.env.TEST_PARALLEL_INDEX`, `testInfo.workerIndex`, `testInfo.parallelIndex` (restarted worker keeps `parallelIndex`, gets new `workerIndex`); per-worker DB user fixture example.
- Test order: alphabetical file order when parallelism is disabled; "test list" file (`test.list.ts` with `test.describe(featureBTests)`, `testMatch: 'test.list.ts'`, `workers: 1`).
Flags: serial mode — "Using serial is not recommended". Test lists — warning: "discouraged and supported as a best-effort only" (VS Code extension and tracing may not work). Note: in default and serial modes a lock declared on any test is held for the whole file.


## 4b. Playwright Test (part 2), library, debugging, codegen

### Parameterize tests
URL: https://playwright.dev/docs/test-parameterize
- Test-level parameterization: loop an array with `.forEach(({ name, expected }) => { test(`testing with ${name}`, ...) })`; works with `test.describe()` or multiple tests as long as each test name is unique.
- Hooks placement: put `beforeEach`/`beforeAll`/`afterEach`/`afterAll` OUTSIDE the `forEach` so they are registered once; put them inside a `test.describe()` within the loop if you want hooks per iteration.
- Project-level parameterization: declare an option fixture `person: ['John', { option: true }]` via `base.extend<TestOptions>({...})`, then set it per project in `use: { person: 'Alice' }`.
- Typed config: `defineConfig<TestOptions>({ projects: [...] })` with `import type { TestOptions } from './my-test'`.
- Option can be consumed inside another fixture, e.g. overriding the built-in `page` fixture: `page: async ({ page, person }, use) => { ...; await use(page); }`.
- Environment variables: `process.env.USER_NAME` / `process.env.PASSWORD` in tests; `USER_NAME=me PASSWORD=secret npx playwright test` (Bash), `$env:USER_NAME=me` (PowerShell), `set USER_NAME=me` (Batch).
- Config reading env: `baseURL: process.env.STAGING === '1' ? 'http://staging.example.test/' : 'http://example.test/'`; run with `STAGING=1 npx playwright test`.
- `.env` files via the `dotenv` package: `dotenv.config({ path: path.resolve(__dirname, '.env') })` in `playwright.config.ts`.
- CSV-driven tests: read file with `fs.readFileSync` and parse with `parse` from `csv-parse/sync` (`{ columns: true, skip_empty_lines: true }`), then `for (const record of records) test(`foo: ${record.test_case}`, ...)`.
Flags: Note - "Parameterized projects behavior has changed in version 1.18." The page advises not storing secrets in source code.

### Projects
URL: https://playwright.dev/docs/test-projects
- A project = logical group of tests running with the same configuration; configured in `projects: [...]` in `playwright.config.ts`.
- Multi-browser setup with `devices`: `devices['Desktop Chrome']`, `devices['Desktop Firefox']`, `devices['Desktop Safari']`, mobile `devices['Pixel 5']`, `devices['iPhone 12']`; branded browsers via `devices['Desktop Edge']` + `channel: 'msedge'` and `devices['Desktop Chrome']` + `channel: 'chrome'`.
- Running: "Playwright will run all projects by default"; `npx playwright test --project=firefox` runs a single project. (This page does not mention the `default: false` project option described in the 1.64 release notes.)
- VS Code: test runner runs on the default Chrome profile; choose other profiles via the play button dropdown / "Select Default Profile".
- Multiple environments: per-project `use: { baseURL }` and `retries` (e.g. `staging` with `retries: 2`, `production` with `retries: 0`); top-level `timeout: 60000` shared.
- Splitting tests: per-project `testMatch: /.*smoke.spec.ts/` and `testIgnore: /.*smoke.spec.ts/`.
- Dependencies: `dependencies: ['setup']` with a setup project `{ name: 'setup', testMatch: '**/*.setup.ts' }`; setup tests appear in reporters and are traced; fixtures usable in setup.
- Running sequence: dependencies run first (multiple dependencies run in parallel); dependents run only after all dependency tests pass; if a dependency fails, dependent projects are not run.
- Teardown: `testProject.teardown` property on the setup project; runs after all dependent projects.
- Filtering: `--grep`/`--grep-invert`, `--shard`, location filters and `test.only()` select primary tests; their projects' dependencies still run. `--no-deps` ignores all dependencies and teardowns.
- Custom project parameters: projects can parametrize tests (links to parameterize guide).
Flags: none marked deprecated/experimental on the page.

### Reporters
URL: https://playwright.dev/docs/test-reporters
- CLI `--reporter=line`; config `reporter: 'line'`; multiple reporters as array of tuples: `reporter: [['list'], ['json', { outputFile: 'test-results.json' }]]`.
- CI default: `dot` is the default reporter on CI, `list` is the default locally; idiom `reporter: process.env.CI ? 'dot' : 'list'`.
- Report only failures: `onlyFailures` option on the JSON, JUnit and HTML reporters keeps only tests with unexpected outcomes (including unexpected passes), flaky tests and interrupted tests; every attempt of an included test is retained. Configured independently per reporter; with merging use `npx playwright merge-reports --config=playwright.config.ts ./blob-report`.
- `list` reporter: prints a line per test; options `printSteps` (`PLAYWRIGHT_LIST_PRINT_STEPS`), `printFailuresInline` (`PLAYWRIGHT_LIST_PRINT_FAILURES_INLINE`), `omitTags` (`PLAYWRIGHT_LIST_OMIT_TAGS`), all default `false`; env `PLAYWRIGHT_FORCE_TTY` (`true`, `1`, `false`, `0`, `[WIDTH]`, `[WIDTH]x[HEIGHT]`), `FORCE_COLOR`, `NO_COLOR`.
- `line` reporter: single line for the last finished test, failures printed inline as they occur; option `omitTags` (`PLAYWRIGHT_LINE_OMIT_TAGS`); `PLAYWRIGHT_FORCE_TTY`, `FORCE_COLOR`, `NO_COLOR`.
- `dot` reporter: one character per test - `·` passed, `F` failed, `×` failed or timed out and will be retried, `±` passed on retry (flaky), `T` timed out, `°` skipped; option `omitTags` (`PLAYWRIGHT_DOT_OMIT_TAGS`); `PLAYWRIGHT_FORCE_TTY`, `FORCE_COLOR`, `NO_COLOR`.
- `failures` reporter (`--reporter=failures`, `reporter: 'failures'`): prints failures and successful retries as they occur, followed by a summary, no progress output; combine as `[['failures'], ['html']]`; use `testConfig.quiet` to suppress test stdout/stderr; option `omitTags` (`PLAYWRIGHT_FAILURES_OMIT_TAGS`); `PLAYWRIGHT_FORCE_TTY`, `FORCE_COLOR`, `NO_COLOR`.
- `html` reporter: self-contained folder, default `playwright-report` (in package.json dir or cwd); opens automatically if some tests failed. Options / env vars: `title` (`PLAYWRIGHT_HTML_TITLE`), `onlyFailures` (`PLAYWRIGHT_HTML_ONLY_FAILURES`), `outputFolder` (`PLAYWRIGHT_HTML_OUTPUT_DIR`, default `playwright-report`), `open` (`PLAYWRIGHT_HTML_OPEN`: `'always'` | `'never'` | `'on-failure'` default), `host` (`PLAYWRIGHT_HTML_HOST`, default `localhost`), `port` (`PLAYWRIGHT_HTML_PORT`, default `9323` or any available port), `attachmentsBaseURL` (`PLAYWRIGHT_HTML_ATTACHMENTS_BASE_URL`, default `data/`), `noCopyPrompt` (`PLAYWRIGHT_HTML_NO_COPY_PROMPT`), `noSnippets` (`PLAYWRIGHT_HTML_NO_SNIPPETS`), `doNotInlineAssets` (`PLAYWRIGHT_HTML_DO_NOT_INLINE_ASSETS`, for strict CSP), `mergeFiles` (`PLAYWRIGHT_HTML_MERGE_FILES`, groups tests by top-level `test.describe()` title instead of file).
- Opening reports: `npx playwright show-report`, `npx playwright show-report my-report`, and `npx playwright show-report playwright-report.zip` (zip must contain `index.html` at top level; extracted to a temp dir and served).
- `blob` reporter: contains all details of the run, used to merge reports from sharded runs; default dir `blob-report`; file name `report-<hash>.zip` or `report-<hash>-<shard_number>.zip` (hash computed from `--grep`, `--grep-invert`, `--project`, `testConfig.tag` and file filters). Options / env: `outputDir` (`PLAYWRIGHT_BLOB_OUTPUT_DIR`; "Existing content is deleted before writing the new report"), `fileName` (`PLAYWRIGHT_BLOB_OUTPUT_NAME`), `outputFile` (`PLAYWRIGHT_BLOB_OUTPUT_FILE`, overrides the other two). For multi-environment runs set `tag: process.env.CI_ENVIRONMENT_NAME` (e.g. `"@APIv2"`, `"@linux"`).
- `json` reporter: option `outputFile` (`PLAYWRIGHT_JSON_OUTPUT_FILE`), `onlyFailures` (`PLAYWRIGHT_JSON_ONLY_FAILURES`); env-only `PLAYWRIGHT_JSON_OUTPUT_DIR`, `PLAYWRIGHT_JSON_OUTPUT_NAME`; prints to stdout when no file is given.
- `junit` reporter: options `outputFile` (`PLAYWRIGHT_JUNIT_OUTPUT_FILE`), `onlyFailures` (`PLAYWRIGHT_JUNIT_ONLY_FAILURES`, retains every attempt regardless of `includeRetries`), `stripANSIControlSequences` (`PLAYWRIGHT_JUNIT_STRIP_ANSI`), `includeProjectInTestName` (`PLAYWRIGHT_JUNIT_INCLUDE_PROJECT_IN_TEST_NAME`), `omitTags` (`PLAYWRIGHT_JUNIT_OMIT_TAGS`); env-only `PLAYWRIGHT_JUNIT_OUTPUT_DIR`, `PLAYWRIGHT_JUNIT_OUTPUT_NAME`, `PLAYWRIGHT_JUNIT_SUITE_ID`, `PLAYWRIGHT_JUNIT_SUITE_NAME`; prints to stdout when no file is given.
- `perfetto` reporter (`--reporter=perfetto`): Trace Event Format json for the Perfetto UI or `chrome://tracing`; timeline with a lane per worker, each test a slice with hooks, fixtures and steps nested; slices carry source locations, `testStep.params`, tags, annotations, errors, stdio, attachment paths. Default output `test-results/perfetto.json`; a name ending in `.gz` is gzipped on the fly. Option `outputFile` (`PLAYWRIGHT_PERFETTO_OUTPUT_FILE`); env `PLAYWRIGHT_PERFETTO_OUTPUT_DIR` (default `test-results`), `PLAYWRIGHT_PERFETTO_OUTPUT_NAME` (default `perfetto.json`).
- `github` reporter: automatic failure annotations in GitHub Actions; `reporter: process.env.CI ? 'github' : 'list'`; option `omitTags` (`PLAYWRIGHT_GITHUB_OMIT_TAGS`).
- Custom reporters: class implementing `Reporter` from `@playwright/test/reporter` with `onBegin(config: FullConfig, suite: Suite)`, `onTestBegin(test: TestCase, result: TestResult)`, `onTestEnd(test, result)`, `onEnd(result: FullResult)`; use via `reporter: './my-awesome-reporter.ts'` or `--reporter="./myreporter/my-awesome-reporter.ts"`.
- Third-party reporters listed: Allure Reporter, Github Actions Reporter, Mail Reporter, ReportPortal, Monocart.
Flags: Discouraged - the `github` reporter "is not recommended" when running tests with a matrix strategy (stack trace failures multiply and obscure the GitHub file view). No reporter is marked deprecated or experimental on this page.

### Retries
URL: https://playwright.dev/docs/test-retries
- Worker model: tests run in worker processes (OS processes), each with its own browser; when all tests pass they run in order in one worker.
- On any test failure Playwright discards the entire worker process (with the browser) and starts a new one; `beforeAll` runs again in the new worker; with retries enabled the new worker starts by retrying the failed test.
- Enable retries: `npx playwright test --retries=3` or config `retries: 3`. By default failing tests are not retried.
- Result categories: "passed" (first run), "flaky" (failed first, passed on retry), "failed" (failed first run and all retries).
- Detect retries at runtime: `testInfo.retry` (available to any test, hook or fixture).
- Per-group/file retries: `test.describe.configure({ retries: 2 })`.
- Serial mode: `test.describe.serial()` / `test.describe.configure({ mode: 'serial' })` - dependent tests run together in order; after a failure subsequent tests are skipped; the whole group is retried together.
- Reuse a single page between tests: create with `browser.newPage()` in `test.beforeAll()` and `page.close()` in `test.afterAll()`, combined with `mode: 'serial'`.
- This page does NOT mention `retryStrategy` (it is only in the 1.62 release notes / TestConfig API).
Flags: Note - "It is usually better to make your tests isolated, so they can be efficiently run and retried independently" (serial mode is discouraged in favour of isolated tests).

### Sharding
URL: https://playwright.dev/docs/test-sharding
- Shard with `--shard=x/y`, e.g. `npx playwright test --shard=1/4` ... `--shard=4/4`, one per machine/job.
- Playwright can only shard tests that can run in parallel: by default it shards test FILES.
- Balancing: with `fullyParallel: true` (`testProject.fullyParallel`) shards are balanced at individual test level (preferred mode); without it, whole files are assigned to shards (the same file may go to different shards across projects), so keep files small and evenly sized.
- Statically skipped tests (`test.skip()`, `test.fixme()`) are not counted when balancing shards.
- Merging: use `reporter: process.env.CI ? 'blob' : 'html'`; blob report goes to `blob-report`, file names contain the shard number; collect into one dir and run `npx playwright merge-reports --reporter html ./all-blob-reports` (outputs `playwright-report`).
- GitHub Actions example: `strategy.matrix` with `shardIndex: [1, 2, 3, 4]`, `shardTotal: [4]`, `fail-fast: false`; run `npx playwright test --shard=${{ matrix.shardIndex }}/${{ matrix.shardTotal }}`; upload `blob-report` with `actions/upload-artifact@v5` (name `blob-report-${{ matrix.shardIndex }}`, `retention-days: 1`, `if: ${{ !cancelled() }}`); example uses `actions/checkout@v6`, `actions/setup-node@v6`, `npx playwright install --with-deps`.
- Merge job: `needs: [playwright-tests]`, `if: ${{ !cancelled() }}`, `actions/download-artifact@v5` with `pattern: blob-report-*` and `merge-multiple: true`, then `npx playwright merge-reports --reporter html ./all-blob-reports`, upload as `html-report--attempt-${{ github.run_attempt }}`.
- Multiple environments (not shards): set `testConfig.tag` (e.g. `tag: process.env.CI_ENVIRONMENT_NAME`, like `"@APIv2"`) so the blob report and merge tool can distinguish them.
- `merge-reports` CLI options: `--reporter reporter-to-use` (comma-separated list allowed, e.g. `--reporter=html,github`), `--config path/to/config/file` (e.g. `merge.config.ts` with `testDir: 'e2e'`, `reporter: [['html', { open: 'never' }]]`); merging across different OSes requires an explicit merge config to disambiguate the tests root directory.
Flags: none marked deprecated/experimental.

### Timeouts
URL: https://playwright.dev/docs/test-timeouts
- Test timeout: default `30_000` ms; config `timeout: 120_000`; per test `test.setTimeout(120_000)`; `test.slow()` triples the timeout.
- Test timeout covers the test function, fixture setups and `beforeEach` hooks; a separate timeout of the same value is shared between fixture teardowns and `afterEach` hooks; `beforeAll`/`afterAll` get the same value each but do not share time with any test.
- Extend from a hook: `testInfo.setTimeout(testInfo.timeout + 30_000)` in `test.beforeEach`.
- `beforeAll`/`afterAll` timeout: default `30_000` ms (equal to test timeout); change inside the hook with `test.setTimeout(60000)` / `testInfo.setTimeout()`.
- Expect timeout: default `5_000` ms, unrelated to test timeout; config `expect: { timeout: 10_000 }`; per assertion `await expect(locator).toHaveText('hello', { timeout: 10_000 })`.
- Global timeout: no default; config `globalTimeout: 3_600_000`; error "Timed out waiting 3600s for the test suite to run".
- Low-level timeouts (pre-configured; "you should not need to change these"): action timeout - no timeout by default, `use: { actionTimeout: 10_000 }` or `locator.click({ timeout: 10_000 })`; navigation timeout - no timeout by default, `use: { navigationTimeout: 30_000 }` or `page.goto('/', { timeout: 30_000 })`.
- Fixture timeout: none by default (fixture shares the test timeout); set with tuple option `[async ({}, use) => {...}, { timeout: 60_000 }]` (also `{ scope: 'test', timeout: 30_000 }`); useful for slow worker-scoped fixtures.
Flags: Discouraged - changing low-level action/navigation timeouts: "If you happen to be in this section because your test are flaky, it is very likely that you should be looking for the solution elsewhere."

### TypeScript
URL: https://playwright.dev/docs/test-typescript
- Playwright transforms TypeScript itself and does NOT type-check; tests run even with non-critical compilation errors. Recommended: run `npx tsc -p tsconfig.json --noEmit` in CI and `npx tsc -p tsconfig.json --noEmit -w` locally.
- Supported tsconfig options only: `allowJs`, `baseUrl`, `paths`, `jsx`, `jsxFactory`, `jsxFragmentFactory`, `jsxImportSource`, `useDefineForClassFields`, `references`, `extends`. `target` is used only to determine `useDefineForClassFields`.
- Recommended: a separate `tests/tsconfig.json` for tests.
- Path mapping: `compilerOptions.paths` (e.g. `"@myhelper/*": ["packages/myhelper/*"]`, relative to the tsconfig).
- JSX: `.tsx`/`.jsx` compiled per `jsx`, `jsxFactory`, `jsxFragmentFactory`, `jsxImportSource`; when `jsx` is unspecified, `preserve` or `react-native`, the automatic runtime from `react/jsx-runtime` is used.
- Class fields: follow `useDefineForClassFields` like `tsc` - enabled for `ES2022`+ targets and when `target` is not specified; when enabled, field initializers run before the constructor body and cannot access constructor parameter properties; set `"useDefineForClassFields": false` for legacy TS semantics.
- tsconfig resolution: closest `tsconfig.json` or `jsconfig.json` per imported file; override with `npx playwright test --tsconfig=tsconfig.test.json` (applies to all imported files) or config `tsconfig: './tsconfig.test.json'` (used for test files, reporters etc., but not for loading the playwright config itself or files it imports).
- Manual compilation fallback: `tests/tsconfig.json` with `outDir: "../tests-out"`, scripts `"pretest": "tsc --incremental -p tests/tsconfig.json"`, `"test": "playwright test -c tests-out"`.
Flags: none marked deprecated/experimental. Warning-like note: Playwright does not check types.

### UI Mode
URL: https://playwright.dev/docs/test-ui-mode
- Open with `npx playwright test --ui`.
- Sidebar lists all test files; run all, a file, a describe block or a single test via the triangle icon.
- Filter by text, `@tag`, status (passed / failed / skipped) and by projects from `playwright.config`.
- Project dependencies: UI mode does not take setup tests into consideration - you must manually run setup tests first.
- Trace panels: Timeline view (hover for snapshots, double-click an action for its time range, slider to select a range), Actions (Before/After tabs), Pop out DOM snapshot (open browser DevTools on it), Pick locator + locator playground with copy button, Source (with "Open in VSCode" button), Call, Log, Errors, Console, Network (sortable; headers and bodies), Attachments (image diff / actual / expected with slider), Metadata.
- Watch mode: eye icon next to a test (or at the top of the sidebar for all) re-runs tests on change.
- Docker & GitHub Codespaces: `npx playwright test --ui-host=0.0.0.0`; static port with `--ui-port=8080`; Codespaces forwards the port automatically.
Flags: Security note - with `--ui-host`, UI Mode "with your traces, passwords and secrets, is accessible to anyone who can reach this address and port"; with `--ui-port`, other users on the machine can connect, run your tests and read project files and traces.

### Web server
URL: https://playwright.dev/docs/test-webserver
- `webServer` config option (`testConfig.webServer`) launches a local dev server (or multiple) before tests.
- Example: `webServer: { command: 'npm run start', url: 'http://localhost:3000', reuseExistingServer: !process.env.CI, stdout: 'ignore', stderr: 'pipe' }`.
- Properties: `command`; `cwd` (defaults to config file directory); `env` (defaults to `process.env` plus `PLAYWRIGHT_TEST=1`); `gracefulShutdown` (default: process group is forcefully `SIGKILL`ed; `{ signal: 'SIGTERM', timeout: 500 }` or `SIGINT`; `0` timeout means no `SIGKILL`; ignored on Windows; Docker containers require `SIGTERM`); `ignoreHTTPSErrors` (default `false`); `name` (log prefix, default `[WebServer]`); `reuseExistingServer`; `stderr` (default `"pipe"`); `stdout` (default `"ignore"`); `timeout` (default 60000 ms); `url`; `wait`.
- `url` readiness: server must return a 2xx, 3xx, 400, 401, 402 or 403 status code.
- `wait`: object with optional `stdout` and/or `stderr` regular expressions; named capture groups go to env, e.g. `/Listening on port (?<my_server_port>\d+)/` -> `process.env['MY_SERVER_PORT']`. If both `url` and `wait` are set, the server is considered started when at least one condition is met.
- `reuseExistingServer: false` throws if something is already listening on the `port`/`url`.
- `baseURL` in `use: {}` recommended alongside `webServer`; used by `page.goto()`, `page.route()`, `page.waitForURL()`, `page.waitForRequest()`, `page.waitForResponse()` via the `URL()` constructor; example `await page.goto('./login')`.
- Multiple web servers: `webServer: [ { command, url, name: 'Frontend', ... }, { command, url, name: 'Backend', ... } ]`.
Flags: Deprecated - `port` ("Deprecated. Use `url` instead.").

### Assertions
URL: https://playwright.dev/docs/test-assertions
- `expect(value)` with generic matchers plus web-specific async matchers that retry until the condition is met; default assertion timeout 5 seconds, configured via `testConfig.expect`.
- Auto-retrying assertions (must be awaited), full list on the page: `expect(locator).toBeAttached()`, `toBeChecked()`, `toBeDisabled()`, `toBeEditable()`, `toBeEmpty()`, `toBeEnabled()`, `toBeFocused()`, `toBeHidden()`, `toBeInViewport()`, `toBeVisible()`, `toContainText()`, `toContainClass()`, `toHaveAccessibleDescription()`, `toHaveAccessibleName()`, `toHaveAttribute()`, `toHaveClass()`, `toHaveCount()`, `toHaveCSS()`, `toHaveId()`, `toHaveJSProperty()`, `toHaveRole()`, `toHaveScreenshot()`, `toHaveText()`, `toHaveValue()`, `toHaveValues()`, `toMatchAriaSnapshot()`; `expect(page).toMatchAriaSnapshot()`, `expect(page).toHaveScreenshot()`, `expect(page).toHaveTitle()`, `expect(page).toHaveURL()`; `expect(response).toBeOK()`.
- Non-retrying assertions, full list: `toBe()`, `toBeCloseTo()`, `toBeDefined()`, `toBeFalsy()`, `toBeGreaterThan()`, `toBeGreaterThanOrEqual()`, `toBeInstanceOf()`, `toBeLessThan()`, `toBeLessThanOrEqual()`, `toBeNaN()`, `toBeNull()`, `toBeTruthy()`, `toBeUndefined()`, `toContain()` (string / array or set), `toContainEqual()`, `toEqual()`, `toHaveLength()`, `toHaveProperty()`, `toMatch()`, `toMatchObject()`, `toStrictEqual()`, `toThrow()`.
- Asymmetric matchers: `expect.any()`, `expect.anything()`, `expect.arrayContaining()`, `expect.arrayOf()`, `expect.closeTo()`, `expect.objectContaining()`, `expect.stringContaining()`, `expect.stringMatching()`.
- Negation: `.not` (e.g. `await expect(locator).not.toContainText('some text')`).
- Soft assertions: `expect.soft(...)` - do not terminate the test but mark it failed; check with `expect(test.info().errors).toHaveLength(0)`; only work with the Playwright test runner.
- Custom message: `expect(value, 'should be logged in')` second argument - shown in reporters for passing and failing expects; also `expect.soft(value, 'my soft assertion')`.
- `expect.configure({ timeout: 10000 })` / `expect.configure({ soft: true })` create pre-configured expect instances.
- `expect.poll(fn, { message, timeout, intervals })` - timeout defaults to 5 seconds (pass 0 to disable), `intervals` default `[100, 250, 500, 1000]`.
- `expect.soft.poll(...)` and `expect.configure({ soft: true }).poll(...)` are supported.
- `expect(async () => {...}).toPass({ intervals, timeout })` - intervals default `[100, 250, 500, 1000]`; "by default `toPass` has timeout 0 and does not respect custom expect timeout".
- Custom matchers: `baseExpect.extend({ async toHaveAmount(locator, expected, options) {...} })` returning `{ message, pass, name, expected, actual }`; uses `this.isNot`, `this.utils.matcherHint`, `this.utils.printExpected`, `this.utils.printReceived`.
- Generic custom matchers: declare in `declare global { namespace PlaywrightTest { interface Matchers<R, T = unknown> { ... } } }`; matcher needs explicit `this: ExpectMatcherState`.
- Combine matchers/fixtures from modules: `mergeExpects(dbExpect, a11yExpect)` and `mergeTests(dbTest, a11yTest)` from `@playwright/test`.
Flags: Discouraged - non-retrying assertions for async page state ("can lead to a flaky test. Prefer auto-retrying assertions whenever possible"). Note - do not confuse Playwright's `expect` with the `expect` library (not fully integrated with the test runner).

### Visual comparisons
URL: https://playwright.dev/docs/test-snapshots
- `await expect(page).toHaveScreenshot()` - first run generates the reference ("A snapshot doesn't exist at ..., writing actual."), later runs compare; it takes screenshots until two consecutive ones match.
- Golden files live in `<test-file>-snapshots/` (e.g. `example.spec.ts-snapshots/`); auto name like `example-test-1-chromium-darwin.png` = auto-generated name + browser name + platform; with multiple projects the project name replaces `chromium`.
- Named snapshot: `toHaveScreenshot('landing.png')`; array of path segments `toHaveScreenshot(['relative', 'path', 'to', 'snapshot.png'])` must stay inside the per-file snapshots directory or it throws.
- Path/name configurable with `testConfig.snapshotPathTemplate`.
- WebP: PNG by default; name with `.webp` (`toHaveScreenshot('landing.webp')`) stores lossless WebP; config `expect: { toHaveScreenshot: { type: 'webp' } }` stores all unnamed snapshots as WebP.
- Update with `npx playwright test --update-snapshots`.
- Hover effects: move the mouse away first, `await page.mouse.move(-1, -1)`.
- Options: `threshold` (0 strict to 1 lax, default `0.2`) and `maxDiffPixels` (unset by default); comparison uses the pixelmatch library; set per call or in config `expect: { toHaveScreenshot: { maxDiffPixels: 100, threshold: 0.1 } }` (globally or per project).
- `stylePath`: custom stylesheet applied while taking the screenshot (e.g. hide `iframe`), per call or `expect: { toHaveScreenshot: { stylePath: './screenshot.css' } }`.
- Non-image snapshots: `expect(value).toMatchSnapshot(snapshotName)` for text or arbitrary binary data (content type auto-detected), e.g. `toMatchSnapshot('hero.txt')`; commit the `-snapshots` directory to version control.
Flags: Warning - browser rendering varies by host OS, version, settings, hardware, power source, headless mode etc.; run in the same environment where baselines were generated. Nothing marked deprecated/experimental.

### Snapshot testing (Aria snapshots)
URL: https://playwright.dev/docs/aria-snapshots
- `await expect(page).toMatchAriaSnapshot(`...`)` and `expect(locator).toMatchAriaSnapshot()` assert the accessibility tree against a YAML template; "A template is a constraint, not necessarily a complete serialization of the accessibility tree."
- Page compares assertion testing vs snapshot testing (advantages / disadvantages / when to use).
- YAML node syntax: `- role "name" [attribute=value]`; quoted strings are exact, `/patterns/` are regular expressions; attributes: `checked`, `disabled`, `expanded`, `invalid`, `level`, `pressed`, `selected` (e.g. `[pressed=mixed]`, `[level=1]`).
- Matching rules: case-sensitive, whitespace normalized, order-sensitive; a single-node template can match at any depth; multiple top-level nodes must match under the same parent in order.
- Partial matching: omit names, attributes or children (e.g. `- button`, `- checkbox`, `- list:` with only one `listitem`).
- Strict matching via `/children` property: `contain` (default), `equal`, `deep-equal`; `/children: contain` on a nested node overrides inherited `deep-equal`.
- Global children mode: `expect: { toMatchAriaSnapshot: { children: 'equal' } }`.
- Regex matching: `- heading /Issues \d+/`; link destinations via `/url` property (string or regex, e.g. `- /url: /https://www.youtube.com/channel/.*/`).
- Generating: Codegen "Assert snapshot" action and "Aria snapshot" tab; empty template `toMatchAriaSnapshot('')` generates on the fly (works without `-u`).
- Updating: `--update-snapshots` / `-u`. Modes: `default` (no flag: absent snapshots are generated but those tests fail), `missing` (generate absent snapshots and keep tests passing), `changed` (what `-u` uses; updates mismatching snapshots), `all` (regenerate every snapshot), `none` (no updates). Adjust `--timeout` if generation takes longer than the test timeout.
- Source update method: `--update-source-method` = `patch` (default, unified diff for `git apply`), `3way` (merge conflict markers), `overwrite`.
- Separate files: `toMatchAriaSnapshot({ name: 'main.aria.yml' })`, stored in `example.spec.ts-snapshots`; only one snapshot regardless of browser; path template `expect: { toMatchAriaSnapshot: { pathTemplate: '__snapshots__/{testFilePath}/{arg}{ext}' } }`.
- Programmatic: `page.ariaSnapshot()` and `locator.ariaSnapshot()` return YAML.
- Examples covered: headings with `[level=N]`, `text:` nodes, `paragraph`, links with `/url`, `textbox` showing value, lists / listitems, `group` (details/summary), `[checked]`, `[pressed=true]`, `aria-invalid` -> `[invalid]`, `[invalid=grammar]`, `[invalid=spelling]` (`false` omitted).
Flags: none marked deprecated/experimental. Stated disadvantages of snapshot testing: over-reliance, granularity, not suitable for highly dynamic content.

### Best Practices
URL: https://playwright.dev/docs/best-practices
- Testing philosophy: test user-visible behavior (not implementation details such as function names or CSS classes); make tests as isolated as possible (own local storage, session storage, data, cookies); use `test.beforeEach` for repeated steps, or reuse signed-in state with a setup project; a little duplication is OK.
- Avoid testing third-party dependencies - mock with the Network API: `page.route('**/api/...', route => route.fulfill({ status: 200, body: testData }))`.
- Testing with a database: control the data, use a staging environment; for visual regression keep OS and browser versions the same.
- Use locators (auto-waiting, retry-ability): prefer `page.getByRole('button', { name: 'submit' })`; use chaining and filtering: `page.getByRole('listitem').filter({ hasText: 'Product 2' }).getByRole('button', { name: 'Add to cart' })`.
- Prefer user-facing attributes to XPath or CSS selectors (bad example `page.locator('button.buttonIcon.episode-actions-later')`).
- Generate locators with `npx playwright codegen playwright.dev` ('Record' / 'Pick Locator' buttons) or the VS Code extension.
- Use web-first assertions: `await expect(page.getByText('welcome')).toBeVisible()`; do NOT use `expect(await page.getByText('welcome').isVisible()).toBe(true)`.
- Debugging: locally the VS Code extension or `npx playwright test --debug` / `npx playwright test example.spec.ts:9 --debug`; on CI use the trace viewer instead of videos and screenshots; traces on the first retry; local `npx playwright test --trace on`, then `npx playwright show-report`.
- Tooling: VS Code extension, test generator, trace viewer, UI Mode, TypeScript.
- Test across all browsers via `projects` with `devices['Desktop Chrome']`, `devices['Desktop Firefox']`, `devices['Desktop Safari']`.
- Keep Playwright up to date: `npm install -D @playwright/test@latest`; check version with `npx playwright --version`.
- CI: run on each commit and PR; use Linux on CI (cheaper); consider sharding; install only needed browsers: `npx playwright install chromium --with-deps` instead of `npx playwright install --with-deps`.
- Lint tests: TypeScript + ESLint rule `@typescript-eslint/no-floating-promises`; run `tsc --noEmit` on CI.
- Parallelism and sharding: `test.describe.configure({ mode: 'parallel' })` for independent tests in one file; `npx playwright test --shard=1/3`.
- Productivity tip: soft assertions `expect.soft(...)`.
Flags: Discouraged - XPath/CSS-class selectors, manual assertions like `isVisible()` inside `expect`, testing third-party sites, setting trace to `on` for every test ("very performance heavy"), videos and screenshots for CI debugging (use traces).

### Library
URL: https://playwright.dev/docs/library
- Playwright Library (`playwright` package) vs Playwright Test (`@playwright/test`): for end-to-end testing you normally want `@playwright/test`.
- Library example: `chromium.launch()`, `browser.newContext(devices['iPhone 11'])`, `context.newPage()`, `context.route('**.jpg', route => route.abort())`, `node:assert`, explicit `context.close()` / `browser.close()`; run with `node my-script.js`.
- Test equivalent: `test.use(devices['iPhone 11'])`, `{ page, context }` fixtures, `await expect(page).toHaveTitle('Example')`; run with `npx playwright test`.
- Key differences table: install `npm install playwright` vs `npm init playwright@latest`; browsers via `@playwright/browser-chromium`, `@playwright/browser-firefox`, `@playwright/browser-webkit` packages vs `npx playwright install` (or `npx playwright install chromium`); no built-in web-first assertions in Library; Library timeouts default to 30s for most operations vs Test where most operations don't time out but each test has a 30s timeout; explicit cleanup vs automatic; fixtures are lazily initialized in Test.
- Test runner extras: configuration matrix and projects, parallelization, web-first assertions, reporting, retries, easily enabled tracing.
- Install: `npm i -D playwright`; `npx playwright install chromium firefox webkit`.
- Headed / slow: `firefox.launch({ headless: false, slowMo: 50 })`; first script takes `page.screenshot({ path: 'example.png' })` in WebKit.
- Record scripts: `npx playwright codegen wikipedia.org`.
- Browser download env vars: `HTTPS_PROXY`, `PLAYWRIGHT_DOWNLOAD_HOST` (internal artifact repository instead of Microsoft's CDN), `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`.
- TypeScript support: `// @ts-check`, JSDoc `/** @type {import('playwright').Page} */`, `let page: import('playwright').Page`.
Flags: The plain `assert(await page.title() === ...)` is marked "not a Web First assertion". Nothing marked deprecated/experimental.

### Debugging Tests
URL: https://playwright.dev/docs/debug
- VS Code debugger (recommended): error messages in the editor with call log; live debugging with `Show Browser` (click or edit a locator in VS Code to highlight it in the browser); Pick locator button; breakpoints + right-click "Debug Test"; choose debug browser via 'Select Default Profile' (default is the Chromium profile).
- Debug using Chrome DevTools: choose `Run Test` (not `Debug Test`) with `Show Browser` enabled - the browser session is reused so DevTools can stay open.
- Playwright Inspector: `npx playwright test --debug` - browsers launch headed and default timeout is set to 0; runs tests one by one.
- Variants: `npx playwright test example.spec.ts:10 --debug`, `npx playwright test --project=chromium --debug`, `--project="Mobile Safari"`, `--project="Microsoft Edge"`, `npx playwright test example.spec.ts:10 --project=webkit --debug`.
- Inspector features: step / play / pause toolbar, `await page.pause()` as a breakpoint ("Resume" runs to it), live editing locators in the Pick Locator field, picking locators, actionability logs (visible, enabled, stable, scrolled into view; pending when not reachable).
- Trace Viewer summarized (links to the trace viewer guide).
- Browser Developer Tools: `PWDEBUG=console npx playwright test` exposes a `playwright` object in the DevTools console: `playwright.$(selector)`, `playwright.$$(selector)`, `playwright.inspect(selector)`, `playwright.locator(selector)`, `playwright.selector(element)`.
- Verbose API logs: `DEBUG=pw:api npx playwright test`.
- Headed mode: `chromium.launch({ headless: false, slowMo: 100 })`.
Flags: Note - for WebKit, launching WebKit Inspector during execution prevents the script from executing further and resets pre-configured user agent and device emulation.

### Trace viewer
URL: https://playwright.dev/docs/trace-viewer
- Open a trace: `npx playwright show-trace path/to/trace.zip`, or in the browser at trace.playwright.dev (drag and drop / `Select file`; loads entirely in the browser, no data transmitted externally).
- Remote traces: `npx playwright show-trace https://example.com/trace.zip`; or `https://trace.playwright.dev/?trace=<url>` (CORS rules may apply).
- Record locally: `npx playwright test --trace on`, then `npx playwright show-report` and click the trace icon; UI Mode traces each test automatically.
- Record on CI: `retries: 1` + `use: { trace: 'on-first-retry' }` produces a `trace.zip` per retried test.
- Trace option values listed on this page: `'on-first-retry'`, `'on-all-retries'`, `'off'`, `'on'` (not recommended, performance heavy), `'retain-on-failure'`; "more granular options available, see testOptions.trace" (this page does not list `'retain-on-first-failure'` or `'retain-on-failure-and-retries'`).
- Library mode: `context.tracing.start({ screenshots: true, snapshots: true })` before creating the page, `context.tracing.stop({ path: 'trace.zip' })`.
- Viewer features: Actions (Before/After), Screenshots film strip (when `screenshots` on, default), Snapshots (Before / Action / After DOM snapshots, Action shows the exact click position), Source, Call, Log, Errors, Console, Network, Metadata, Attachments (image diff / actual / expected slider).
- Filtering: double-click an action or drag a range in the timeline to filter console and network logs; "Show all" resets.
Flags: Discouraged - `trace: 'on'` ("not recommended as it's performance heavy").

### Test generator
URL: https://playwright.dev/docs/codegen
- Codegen records actions and generates tests, prioritizing role, text and test id locators and making them unique.
- VS Code: "Record new" (creates `test-1.spec.ts`), "Record at cursor" (needs a browser opened with 'Show browser'), "Pick locator".
- Assertions generated from the toolbar: `'assert visibility'`, `'assert text'`, `'assert value'`.
- CLI: `npx playwright codegen demo.playwright.dev/todomvc` (URL optional) opens a browser window plus the Playwright Inspector with record / copy / clear buttons and 'Pick Locator'.
- Emulation flags: `--viewport-size="800,600"`, `--device="iPhone 13"`, `--color-scheme=dark`, `--timezone="Europe/Rome"`, `--geolocation="41.890221,12.492348"`, `--lang="it-IT"`.
- Auth state: `--save-storage=auth.json` (saves cookies, localStorage and IndexedDB data at session end), `--load-storage=auth.json`.
- `--user-data-dir=/path/to/your/browser/data/` uses a fixed browser profile.
- `--http-credentials="username:password"` for HTTP Basic Authentication (sent to any origin that requests them during the recording; included in generated code).
- Custom setup: call `await page.pause()` in a headed (`headless: false`) script (e.g. with `browserContext.route()`) to open the codegen controls.
Flags: Warning - "As of Chrome 136, the default user data directory cannot be accessed via automated tooling"; create a separate user data directory. Keep `auth.json` local / in `.gitignore` (sensitive). Text says "Use the `--viewport` option" but the example flag is `--viewport-size`.


## 4c. Guides

### Accessibility testing
URL: https://playwright.dev/docs/accessibility-testing
- Uses the third-party `@axe-core/playwright` package (`import AxeBuilder from '@axe-core/playwright'`); Playwright has no built-in a11y engine on this page.
- Full-page scan: `const results = await new AxeBuilder({ page }).analyze();` then `expect(results.violations).toEqual([])`.
- Scope a scan to part of the page with `AxeBuilder.include('#selector')`; wait for the UI state first (`locator.waitFor()`) because `analyze()` scans the page as it is at call time.
- WCAG-only scan with `AxeBuilder.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])`.
- Known issues, option 1: `AxeBuilder.exclude('#element')` (excludes the element and all descendants, and disables all rules for it).
- Known issues, option 2: `AxeBuilder.disableRules(['duplicate-id'])` (rule ids come from the `id` property of violations).
- Known issues, option 3: snapshot a fingerprint (`rule: violation.id`, `targets: violation.nodes.map(node => node.target)`) with `expect(...).toMatchSnapshot()`.
- Attach full scan results with `testInfo.attach('accessibility-scan-results', { body: JSON.stringify(results, null, 2), contentType: 'application/json' })`.
- Shared configuration via a fixture: `base.extend<AxeFixture>({ makeAxeBuilder: async ({ page }, use) => { ... } })`, used as `makeAxeBuilder().include(...).analyze()`.
- Recommends Accessibility Insights for Web for manual assessment (WCAG 2.1 AA).
Flags: Disclaimer — automated tests catch only some problems; combine with manual assessment and inclusive user testing. Explicit "Don't do this! This is fragile": `expect(accessibilityScanResults.violations).toMatchSnapshot()` on the whole violations array. No mention of `page.accessibility` (removed in 1.57 per release notes).

### Auto-waiting (Actionability)
URL: https://playwright.dev/docs/actionability
- Actions auto-wait for actionability checks; if they do not pass within `timeout` the action fails with `TimeoutError`.
- Six checks: Visible, Stable, Receives Events, Enabled, Editable, **Not Inert**.
- Per-action table. `locator.check()`, `click()`, `dblclick()`, `setChecked()`, `tap()`, `uncheck()`: Visible + Stable + Receives Events + Enabled + Not Inert.
- `locator.hover()`, `locator.dragTo()`: Visible + Stable + Receives Events only. `locator.screenshot()`: Visible + Stable.
- `locator.fill()`, `locator.clear()`: Visible + Enabled + Editable + Not Inert. `locator.selectOption()`: Visible + Enabled + Not Inert. `locator.selectText()`: Visible. `locator.scrollIntoViewIfNeeded()`: Stable.
- No checks at all: `locator.blur()`, `dispatchEvent()`, `focus()`, `press()`, `pressSequentially()`, `setInputFiles()`.
- `force` option (e.g. `locator.click({ force: true })`) disables non-essential checks, e.g. the receives-events check.
- Auto-retrying assertions table: `toBeAttached`, `toBeChecked`, `toBeDisabled`, `toBeEditable`, `toBeEmpty`, `toBeEnabled`, `toBeFocused`, `toBeHidden`, `toBeInViewport`, `toBeVisible`, `toContainText`, `toHaveAttribute`, `toHaveClass`, `toHaveCount`, `toHaveCSS`, `toHaveId`, `toHaveJSProperty`, `toHaveText`, `toHaveValue`, `toHaveValues`, `expect(page).toHaveTitle()`, `expect(page).toHaveURL()`, `expect(response).toBeOK()`.
- Visible = non-empty bounding box and no `visibility:hidden`; zero-size and `display:none` are not visible; `opacity:0` IS visible.
- Stable = same bounding box for at least two consecutive animation frames.
- Enabled = not disabled; disabled covers `[disabled]` on `<button>`, `<select>`, `<input>`, `<textarea>`, `<option>`, `<optgroup>`, a `<fieldset disabled>` ancestor, or a descendant of `[aria-disabled=true]`.
- Editable = enabled and not readonly (`[readonly]` on select/input/textarea, or `[aria-readonly=true]` with a supporting role).
- Not Inert = not an element with the `inert` attribute and not a descendant of one.
- Receives Events = element is the hit target of the pointer event at the action point (detects overlays).
Flags: none marked deprecated. The first bullet of the click example is "locator resolves to exactly one element" (strictness).

### API testing
URL: https://playwright.dev/docs/api-testing
- `APIRequestContext` sends HTTP(S) requests from Node.js without a page: test the server API, prepare server state, validate post-conditions.
- Config for API tests: `use: { baseURL: 'https://api.github.com', extraHTTPHeaders: { 'Accept': ..., 'Authorization': `token ${process.env.API_TOKEN}` } }`; can also be set with `test.use()`.
- Proxy: `use: { proxy: { server, username, password } }` is picked up automatically by the `request` fixture.
- Built-in `request` fixture: `request.post(url, { data: {...} })`, `request.get(url)`, `request.delete(url)`; assert with `expect(response.ok()).toBeTruthy()` and `expect(await response.json()).toContainEqual(expect.objectContaining({...}))`.
- Setup/teardown with `test.beforeAll(async ({ request }) => ...)` / `test.afterAll(...)`.
- Manual context: `import { request } from '@playwright/test'; const context = await request.newContext({ baseURL })` (the fixture calls `apiRequest.newContext()` behind the scenes); per-call `headers` option.
- In UI tests: `playwright.request.newContext({ baseURL, extraHTTPHeaders })` in `beforeAll`, `apiContext.dispose()` in `afterAll`; use for establishing preconditions and validating postconditions.
- Auth state reuse: `requestContext.storageState({ path: 'state.json' })` then `browser.newContext({ storageState: 'state.json' })`; storage state is interchangeable between `BrowserContext` and `APIRequestContext`. `request.newContext({ httpCredentials: { username, password } })`.
- Two kinds of context: `browserContext.request` / `page.request` (shares cookies with the browser context: sends `Cookie`, applies `Set-Cookie`) vs isolated `apiRequest.newContext()` / `playwright.request.newContext()` (own cookie jar).
- `context.request.fetch(route.request())` inside a `context.route()` handler, then `route.fulfill({ response, headers })`.
Flags: none. The page does not mention `apiRequestContext.addCookies()/cookies()/clearCookies()`, typed `request.get<T>()`, or `apiResponse.timing()` (those appear only in release notes).

### Authentication
URL: https://playwright.dev/docs/auth
- Recommended location: `playwright/.auth` directory, added to `.gitignore` (Bash / PowerShell / Batch commands given).
- Basic (shared account): `tests/auth.setup.ts` with `import { test as setup } from '@playwright/test'`, log in, `await page.waitForURL(...)`, then `await page.context().storageState({ path: authFile })`.
- Config: `{ name: 'setup', testMatch: /.*\.setup\.ts/ }` project, and each browser project has `use: { storageState: 'playwright/.auth/user.json' }` plus `dependencies: ['setup']`.
- IndexedDB (e.g. Firebase Authentication): `storageState({ path: authFile, indexedDB: true })`; IndexedDB is not included by default.
- Stored state must be deleted when it expires; alternatively write it under `testProject.outputDir`, which is cleaned before every run.
- UI mode does not run the `setup` project by default: enable `setup` in the filters, run `auth.setup.ts`, disable it again.
- Moderate (one account per worker): `playwright/fixtures.ts` with `baseTest.extend<{}, { workerStorageState: string }>`, overriding `storageState: ({ workerStorageState }, use) => use(workerStorageState)` and a worker fixture `[async ({ browser }, use) => {...}, { scope: 'worker' }]`; uses `test.info().parallelIndex`, `test.info().project.outputDir`, and `browser.newPage({ storageState: undefined })` for a clean login.
- Authenticate via API: `setup('authenticate', async ({ request }) => { await request.post(url, { form: {...} }); await request.storageState({ path: authFile }); })`; worker-fixture variant with `request.newContext({ storageState: undefined })` and `context.dispose()`.
- Multiple roles: several `setup(...)` tests writing `admin.json` / `user.json`; per file or group `test.use({ storageState: 'playwright/.auth/admin.json' })`.
- Multiple roles in one test: `browser.newContext({ storageState: ... })` twice; or POM fixtures (`adminPage`, `userPage`) each creating its own context.
- Session storage is not persisted by Playwright: save with `page.evaluate(() => JSON.stringify(sessionStorage))`, restore with `context.addInitScript(storage => {...}, sessionStorage)`.
- Opt out of auth for a file: `test.use({ storageState: { cookies: [], origins: [] } })`.
- Statement: reusing authenticated state "covers cookies, local storage, IndexedDB and passkey (WebAuthn) based authentication".
Flags: danger box — the state file may contain sensitive cookies/headers; "We strongly discourage checking them into private or public repositories." The setup-project approach is the recommended one (global setup is only mentioned in passing in the POM-fixtures section). The page does not document `browserContext.credentials` or `page.localStorage`.

### Clock
URL: https://playwright.dev/docs/clock
- `page.clock.setFixedTime(date)` — fixes `Date.now()` / `new Date()` while timers keep running; the recommended approach.
- `page.clock.install({ time })` — initialises the fake clock; then `pauseAt(date)`, `fastForward('30:00' | ms)`, `runFor(2000)`, `resume()`.
- `page.clock.setSystemTime()` — "only recommended for advanced use cases".
- Overridden globals: `Date`, `Temporal.Now`, `setTimeout`, `clearTimeout`, `setInterval`, `clearInterval`, `requestAnimationFrame`, `cancelAnimationFrame`, `requestIdleCallback`, `cancelIdleCallback`, `performance`, `Event.timeStamp`.
- Recipes: test with a predefined time; consistent time and timers (install, `pauseAt`, `fastForward`); inactivity monitoring (`fastForward('05:00')` fires due timers once, "like closing the laptop lid"); manual ticking with `runFor()` firing all timers and animation frames.
Flags: warning — `install` MUST be called before any other clock-related call; out-of-order calls are undefined behaviour.

### Dialogs
URL: https://playwright.dev/docs/dialogs
- Handles `alert`, `confirm`, `prompt` and `beforeunload`.
- By default dialogs are auto-dismissed; if there is no `page.on('dialog')` listener, all dialogs are dismissed automatically.
- Register before the triggering action: `page.on('dialog', dialog => dialog.accept())`; or `dialog.dismiss()`.
- `dialog.message()`, `dialog.type()`.
- `beforeunload`: `await page.close({ runBeforeUnload: true })` plus a `dialog` handler checking `dialog.type() === 'beforeunload'`; in this case `page.close()` does not wait for the page to close.
- Print dialogs: override `window.print` via `page.evaluate(...)` and wait with `page.waitForFunction('window.waitForPrintDialog')`.
Flags: warning "WRONG!" — a listener that only logs (`dialog.message()`) without accepting/dismissing makes the action hang, because the listener must handle the dialog. The `dialogclosed` event (1.63 release notes) is not on this page.

### Downloads
URL: https://playwright.dev/docs/downloads
- `page.on('download')` is emitted for every attachment; files go to a temporary folder.
- `downloadsPath` option in `browserType.launch()` controls where downloads are persisted.
- Pattern: `const downloadPromise = page.waitForEvent('download'); await ...click(); const download = await downloadPromise;` (no `await` on the promise creation).
- `download.saveAs(path)`, `download.suggestedFilename()`, `download.path()`.
- Variation: `page.on('download', download => download.path().then(console.log))` — forks control flow, the test may end while downloading.
Flags: note — downloaded files are deleted when the browser context that produced them is closed.

### Evaluating JavaScript
URL: https://playwright.dev/docs/evaluating
- `page.evaluate(() => document.location.href)` runs in the page; promises / async functions are awaited automatically.
- Test variables are not visible in the page: pass them as the single argument, `page.evaluate(data => {...}, data)`.
- The evaluation argument can mix serializable values and `JSHandle`s: primitives, arrays, objects, a handle, an object or array of handles (destructuring needs parentheses).
- `page.evaluateHandle('window.button')`, `jsHandle.evaluate((button, from) => ..., 5)`.
- Init scripts: `page.addInitScript({ path: path.resolve(__dirname, '../mocks/preload.js') })` or `browserContext.addInitScript()`.
- Init script as a function with an argument: `page.addInitScript(value => { Math.random = () => value; }, value)`.
Flags: none. Explicit WRONG/CORRECT example for closure variables.

### Events
URL: https://playwright.dev/docs/events
- Wait for an event: `page.waitForRequest('**/*logo*.png')`, `page.waitForEvent('popup')` — start waiting before the action, no `await` until after.
- Listeners: `page.on('request', ...)`, `page.on('requestfinished', listener)`, `page.off('requestfinished', listener)`.
- One-off listener: `page.once('dialog', dialog => dialog.accept('2021'))`.
Flags: none.

### Extensibility
URL: https://playwright.dev/docs/extensibility
- Custom selector engines via `selectors.register(name, createEngine)`; engine exposes `query(root, selector)` and `queryAll(root, selector)`.
- `{ contentScript: true }` option isolates the engine from page JavaScript; all built-in engines run as content scripts (not guaranteed when combined with other custom engines).
- Selectors must be registered before creating the page.
- Recommended wiring: a worker-scoped auto fixture, `selectorRegistration: [async ({ playwright }, use) => { await playwright.selectors.register('tag', createTagNameEngine); await use(); }, { scope: 'worker', auto: true }]`.
- Usage: `page.locator('tag=button')`, chainable with built-ins (`page.locator('tag=div').getByText('Click me')`).
Flags: none.

### Frames
URL: https://playwright.dev/docs/frames
- A `Page` has a main frame; page-level interactions operate in the main frame.
- Locate inside an iframe: `page.frameLocator('.frame-class').getByLabel('User Name')`.
- Frame objects: `page.frame('frame-login')` (by name attribute), `page.frame({ url: /.*domain.*/ })`, then e.g. `frame.fill('#username-input', 'John')`.
Flags: none. Very short page (two sections). It does NOT mention `page.frameLocator()` with no selector (1.63 release notes) or `locator.contentFrame()`.

### Handles
URL: https://playwright.dev/docs/handles
- Two handle types: `JSHandle` (any JS object in the page) and `ElementHandle` (DOM element; is also a `JSHandle`).
- Obtain: `page.evaluateHandle('window')`, `page.$()`, `page.$$()`, and `frame.` counterparts; `page.waitForSelector('#box')` when an `ElementHandle` is really needed (waits for attached and visible).
- `elementHandle.boundingBox()`, `getAttribute()`, `innerText()`, `innerHTML()`, `textContent()`, `jsHandle.evaluate()`.
- Handles as parameters to `page.evaluate(a => a.length, handle)` and inside objects.
- Lifecycle: handles retain the object from GC until the page navigates or `jsHandle.dispose()` is called.
- Locator vs ElementHandle: a handle points at one (possibly stale) element; a locator re-resolves on every use.
Flags: "Discouraged — The use of ElementHandle is discouraged, use Locator objects and web-first assertions instead." Caution: use `ElementHandle` only for extensive DOM traversal on a static page.

### Isolation (browser contexts)
URL: https://playwright.dev/docs/browser-contexts
- Every test runs in its own `BrowserContext` ("incognito-like profiles"), with its own local storage, session storage, cookies; Playwright Test creates a context and a default `page` per test.
- Benefits listed: no failure carry-over, easy debugging, no ordering concerns under parallelism/sharding.
- Two strategies: start from scratch (Playwright's choice) vs cleanup in between.
- Fixtures `{ page, context }`; library equivalent `browser.newContext()` / `context.newPage()`.
- Multiple contexts in one test via the `browser` fixture: `browser.newContext()` twice (e.g. admin and user in a chat).
- Contexts also carry emulation (mobile devices, permissions, locale, color scheme) — see the Emulation guide.
Flags: none.

### Actions (input)
URL: https://playwright.dev/docs/input
- Text: `locator.fill()` (focuses and fires `input`; works for `<input>`, `<textarea>`, `[contenteditable]`); date `'2020-02-02'`, time `'13:15'`, datetime-local `'2020-03-02T05:15'`.
- Checkboxes and radios: `locator.setChecked()`, `locator.check()`, `expect(locator).toBeChecked()`; works with `input[type=checkbox]`, `input[type=radio]`, `[role=checkbox]`.
- Select: `locator.selectOption('blue')`, `selectOption({ label: 'Blue' })`, `selectOption(['red', 'green', 'blue'])`.
- Mouse: `click()`, `dblclick()`, `click({ button: 'right' })`, `click({ modifiers: ['Shift'] })`, `click({ modifiers: ['ControlOrMeta'] })`, `hover()`, `click({ position: { x: 0, y: 0 } })`.
- Forcing: `click({ force: true })`; programmatic click: `locator.dispatchEvent('click')`.
- Typing character by character: `locator.pressSequentially('Hello World!')` with optional `delay`.
- Keys: `locator.press('Enter')`, `'Control+ArrowRight'`, `'$'`, `'Shift+A'`; key names `Backquote, Minus, Equal, Backslash, Backspace, Tab, Delete, Escape, ArrowDown, End, Enter, Home, Insert, PageDown, PageUp, ArrowRight, ArrowUp, F1 - F12, Digit0 - Digit9, KeyA - KeyZ`; modifiers `Shift, Control, Alt, Meta`.
- Uploads: `locator.setInputFiles(path)`, an array of paths, a directory, `[]` to clear, or `{ name, mimeType, buffer }`; relative paths resolve from the current working directory.
- Dynamic file inputs: `page.waitForEvent('filechooser')` then `fileChooser.setFiles(path)`; or `page.on('filechooser')`.
- Focus: `locator.focus()`.
- Drag and drop: `locator.dragTo(target)`; manual with `locator.hover()`, `mouse.down()`, `mouse.move()`, `mouse.up()`.
- Scrolling: automatic before actions; manual `locator.scrollIntoViewIfNeeded()`, `page.mouse.wheel(0, 10)`, `locator.evaluate(e => e.scrollTop += 100)`.
Flags: caution — "Most of the time, you should input text with locator.fill()"; type characters only when the page has special keyboard handling. Note — pages relying on `dragover` need at least two mouse moves (hover the drop target twice). `locator.type()` is not mentioned at all. The page does not mention `locator.drop()` (1.60) or the `scroll: 'auto' | 'none'` action option (1.62).

### Locators
URL: https://playwright.dev/docs/locators
- Recommended built-in locators: `page.getByRole()`, `getByText()`, `getByLabel()`, `getByPlaceholder()`, `getByAltText()`, `getByTitle()`, `getByTestId()`; all also exist on `Locator` and `FrameLocator` for chaining.
- `getByRole('button', { name: 'Sign in' })`, `name` may be a regex (`{ name: /submit/i }`); role locators are the first priority.
- `getByText('Welcome, John', { exact: true })` or regex; text matching always normalises whitespace, even with exact. Use text locators for non-interactive elements, role locators for interactive ones.
- `getByLabel` for form fields; `getByPlaceholder` when there is no label; `getByAltText` for `img`/`area`; `getByTitle` for `title` attributes.
- `getByTestId()` uses `data-testid` by default; change via config `use: { testIdAttribute: 'data-pw' }` or `selectors.setTestIdAttribute()`.
- CSS/XPath: `page.locator('css=button')`, `page.locator('xpath=//button')`, prefixes auto-detected.
- Shadow DOM: all locators pierce open shadow roots by default; exceptions — XPath does not pierce, closed-mode shadow roots are not supported.
- Filtering: `locator.filter({ hasText })`, `{ hasNotText }`, `{ has: locator }`, `{ hasNot: locator }`; `page.locator('x-details', { hasText: 'Details' })`. The inner `has` locator is matched relative to the outer one, not the document root (✖ WRONG example given).
- Operators: chaining (`product.getByRole(...)`), `locator.within(parent)` ("this button, within that dialog"), `locator.and(other)`, `locator.or(other)` (may need `.first()` to avoid a strict mode violation).
- Visible only: `page.locator('button').visible()`; invisible: `locator.filter({ visible: false })`.
- Lists: `expect(locator).toHaveCount(3)`, `expect(locator).toHaveText(['apple', 'banana', 'orange'])`, `locator.first()`, `locator.last()`, `locator.nth(1)`, chained `.filter().filter()`.
- Rare: `await locator.all()` to iterate, `locator.count()` + `nth(i)`, `locator.evaluateAll(list => ...)`.
- Strictness: any single-element operation throws if more than one element matches; multi-element operations such as `count()` are fine.
- Every use of a locator re-resolves the element (no stale references).
Flags: CSS and XPath "are not recommended" (long chains shown as bad practice). `first()`/`last()`/`nth()` "are not recommended" for opting out of strictness. Note on visibility: "It's usually better to find a more reliable way to uniquely identify the element instead of checking the visibility." Tip: use the code generator to produce a locator, then edit it.

### Other locators
URL: https://playwright.dev/docs/other-locators
- CSS locator `page.locator('css=button')`; Playwright CSS pierces open shadow DOM and adds pseudo-classes `:visible`, `:has-text()`, `:has()`, `:is()`, `:nth-match()`.
- Text pseudo-classes: `:has-text("...")` (substring, case-insensitive, must be combined with another CSS specifier), `:text("...")` (smallest element), `:text-is("...")` (exact, case-sensitive), `:text-matches("reg?ex", "i")`.
- `button:visible` — page says prefer the `locator.visible()` shortcut.
- `article:has(div.promo)`; comma-separated selector lists; `:is()`.
- Layout pseudo-classes `:right-of()`, `:left-of()`, `:above()`, `:below()`, `:near()` (50 CSS px default, optional max distance argument).
- `:nth-match(:text("Buy"), 3)` — one-based, elements need not be siblings; usable with `locator.waitFor()`.
- N-th element: `locator('nth=0')`, `locator('nth=-1')` (zero-based).
- Parent element: prefer `page.getByRole('listitem').filter({ has: child })`; fallback `locator('xpath=..')`.
- XPath: `page.locator('xpath=//button')`; strings starting with `//` or `..` are treated as XPath; union with `|`; XPath does not pierce shadow roots.
- Label-to-control retargeting: `click`, `fill`, `inputValue`, `selectText`, `setInputFiles`, `selectOption` on a label act on the associated control; `toHaveText` still targets the label.
- Legacy text locator: `text=Log in`, `text="Log in"` (exact, case-sensitive), `text=/Log\s*in/i`; a quoted selector string is treated as a legacy text locator.
- Attribute shorthands: `id=`, `data-testid=`, `data-test-id=`, `data-test=`.
- Selector chaining with `>>`, and intermediate matches with a `*` prefix (`*css=article >> text=Hello`).
Flags: Layout selectors are "deprecated and may be removed in the future". Warnings (use the recommended alternative instead): XPath, label retargeting ("locate by label text instead"), legacy text locator ("use the modern text locator"), id/data-test shorthands ("locate by test id instead"), `>>` chaining ("chain locators instead"), intermediate `*` matches ("filter by another locator"). Notes: prefer user-visible locators over CSS; prefer `locator.visible()` over `:visible`. There are NO React (`_react=`) or Vue (`_vue=`) selector sections on the page any more.

### Mock APIs
URL: https://playwright.dev/docs/mock
- Mock a request: `await page.route('*/**/api/v1/fruits', async route => { await route.fulfill({ json }); })` — set up before `page.goto()`.
- Modify a real response: `const response = await route.fetch(); const json = await response.json(); ...; await route.fulfill({ response, json });`.
- HAR: `page.routeFromHAR('./hars/fruit.har', { url: '*/**/api/v1/fruits', update: true })` records; `update: false` (or omitted) replays; also `browserContext.routeFromHAR()`.
- Alternative recording: `recordHar` option in `browser.newContext()`.
- Edit the hashed `.txt` payload file inside the `hars` folder and commit it.
- Replay matching rules: URL and HTTP method strictly, POST payload strictly; the entry with the most matching headers wins; redirects are followed automatically; unmatched requests are aborted.
- `.zip` HAR name = archive with payloads as separate entries; can be extracted and edited.
- CLI recording: `npx playwright open --save-har=example.har --save-har-glob="**/api/**" https://example.com`.
- WebSockets: `page.routeWebSocket('wss://example.com/ws', ws => { ws.onMessage(message => { ws.send('response'); }); })`; pass-through with modification via `const server = ws.connectToServer(); server.send(...)` (see `WebSocketRoute`).
Flags: "We recommend the `update` option to record HAR file for your test" (CLI recording is the alternative). The record-a-HAR code sample did not survive conversion on this page (empty heading, no snippet) — the prose is intact.

### Mock browser APIs
URL: https://playwright.dev/docs/mock-browser-apis
- For APIs without dedicated Playwright support, mock them in the page before load with `page.addInitScript(() => { window.navigator.getBattery = async () => mockBattery; })` (battery API example).
- Put the init script in `test.beforeEach`.
- Read-only properties: `Object.defineProperty(Object.getPrototypeOf(navigator), 'cookieEnabled', { value: false })`.
- Verify calls: `page.exposeFunction('logCall', msg => log.push(msg))` and compare `log` with a golden array.
- Updating a mock: a mock class storing listeners, exposed on `window.mockBattery`, driven from the test with `page.evaluate(() => window.mockBattery._setLevel(0.275))`.
Flags: none.

### Navigations
URL: https://playwright.dev/docs/navigations
- `page.goto(url)` waits for the `load` event (and for the redirected page's `load` on a client-side redirect).
- No need to wait for "page loaded": actions auto-wait for the target element; "Playwright operates as a very fast user".
- Hydration: clicks that do nothing / text that disappears are usually poor hydration; verify with "Slow 3G" in DevTools; the right fix is to keep controls disabled until hydration completes.
- Waiting for navigation: `await page.waitForURL('**/login')` after the click.
- BFCache: Playwright disables Back/Forward Cache in all browsers by default; testing BFCache restores is not supported (e.g. via `page.goBack()` it desynchronises the `Page`).
- Navigation vs loading: navigation is committed when response headers are parsed; then `page.url()` updates, `page.on('domcontentloaded')`, `page.on('load')` fire.
Flags: note — in Firefox a page-triggered navigation can interrupt `page.goto()` with `NS_BINDING_ABORTED` (known limitation). The page has no `networkidle` section and does not mention `page.waitForNavigation()` or `page.waitForLoadState()`.

### Network
URL: https://playwright.dev/docs/network
- Routing: `context.route(/.css$/, route => route.abort())` (whole context, includes popups) or `page.route(...)` (single page).
- HTTP auth: `use: { httpCredentials: { username, password } }` / `browser.newContext({ httpCredentials })`.
- Proxy: `use: { proxy: { server, username, password } }`, `chromium.launch({ proxy })`, or per-context `browser.newContext({ proxy: { server } })`; HTTP(S) and SOCKSv5, with bypass hosts.
- Events: `page.on('request')`, `page.on('response')`; `page.waitForResponse('**/api/fetch_data' | /regex/ | predicate)` started before the action.
- Handle: `route.fulfill({ status: 200, body })`; modify: `route.continue({ headers })`, `route.continue({ method: 'POST' })`; abort: `route.abort()`, by `route.request().resourceType() === 'image'`.
- Modify responses: `const response = await route.fetch(); await route.fulfill({ response, body, headers: {...response.headers(), 'content-type': 'text/html'} })`.
- How interception works: the handler runs before the network stack. Headers owned by the network stack (`Cookie`, `Host`, `Accept-Encoding`, `Content-Length`, `Sec-Fetch-*`) are not reliably present in `request.headers()` / `request.allHeaders()` and cannot be overridden; a `cookie` header passed to `route.continue()` is ignored in favour of the cookie store.
- `response.allHeaders()` returns headers as the server sent them, including `Set-Cookie` for `HttpOnly` cookies; with no routes installed `request.allHeaders()` shows the exact wire headers.
- Redirects: the handler is called once for the original request; `response.request()` is the last request in the chain, `request.redirectedFrom()` walks back; fulfilling with a `3xx` does not re-enter the handler (WebKit rejects it); use `url` in `route.continue()` or `route.fallback()` to send the request elsewhere.
- Glob patterns: `*` (no `/`), `**` (any), `?` matches only a literal `?`, `{a,b}` alternatives, `\` escapes; the glob must match the entire URL; use RegExp for complex cases.
- WebSockets: `page.on('websocket', ws => { ws.url(); ws.on('framesent' | 'framereceived' | 'close', ...) })`; mocking is in the Mock APIs guide.
- Missing network events: set `serviceWorkers: 'block'`; MSW's service worker hides requests from `page.route()` / `browserContext.route()`.
Flags: none deprecated. The glob `?` behaviour and the "headers owned by the network stack" section are the items most likely to contradict older material.

### Pages
URL: https://playwright.dev/docs/pages
- `context.newPage()`, `page.goto()`, `page.url()`; a `Page` is one tab or popup in a context.
- Multiple pages: each behaves like a focused, active page (no bring-to-front needed); `context.pages()`; pages inherit context-level emulation and routes.
- New pages (`target="_blank"`): `const pagePromise = context.waitForEvent('page'); ...click(); const newPage = await pagePromise;`.
- Unknown trigger: `context.on('page', async page => { await page.waitForLoadState(); ... })`.
- Popups: `page.waitForEvent('popup')` or `page.on('popup', ...)`; `popup` fires in addition to `browserContext.on('page')`, only for popups of that page.
Flags: none.

### Page object models
URL: https://playwright.dev/docs/pom
- POM = a class representing part of the app, capturing selectors in one place and exposing a higher-level API.
- Example `PlaywrightDevPage` with `readonly page: Page` and `readonly ...: Locator` fields, all assigned inside the constructor (`this.getStartedLink = page.locator('a', { hasText: 'Get started' })`).
- Methods `goto()`, `getStarted()`, `pageObjectModel()`; assertions inside the page object (`await expect(this.gettingStartedHeader).toBeVisible()`).
- Imports types with `import { expect, type Locator, type Page } from '@playwright/test'`.
- Used in tests as `new PlaywrightDevPage(page)`; Test and Library tabs.
Flags: none. The example initialises locators in the constructor, which matters given the 1.65 `useDefineForClassFields` breaking change (field initialisers reading constructor parameter properties now fail). The example uses `page.locator(...)` CSS rather than `getByRole`. POM-as-fixture is shown on the Authentication and Fixtures pages, not here.


## 4d. More guides, component testing, browsers, CI, Docker, integrations, migration

### Screenshots
URL: https://playwright.dev/docs/screenshots
- `page.screenshot({ path: 'screenshot.png' })` — capture a screenshot and save it to a file.
- Full page screenshot: `page.screenshot({ path, fullPage: true })` ("as if you had a very tall screen").
- Capture into buffer: `const buffer = await page.screenshot()` then `buffer.toString('base64')` — for post-processing or third-party pixel diff.
- Element screenshot: `page.locator('.header').screenshot({ path: 'screenshot.png' })`.
- Page says the Screenshots API accepts "many parameters for image format, clip area, quality, etc." (points to the API reference; the options themselves are not listed on this page).
- Note: this guide page does NOT mention WebP; WebP (`type: 'webp'`, `.webp` snapshot names) is documented only in the release notes (1.62 / 1.64) and API reference.

Flags: none (no deprecated/experimental markers on the page).

### Videos
URL: https://playwright.dev/docs/videos
- Playwright Test records video via the `video` option in `use` of the config; "By default videos are off".
- Modes listed on this page: `'off'`, `'on'`, `'retain-on-failure'` (record each test, remove videos of successful runs), `'on-first-retry'` (record only when retrying a test for the first time).
- Video files appear in the test output directory, "typically `test-results`"; see `testOptions.video` for advanced configuration.
- Videos are saved upon browser context closure at the end of a test; with a manually created context you must `await browserContext.close()`.
- Library mode: `browser.newContext({ recordVideo: { dir: 'videos/' } })`, then `await context.close()` so videos are saved.
- Object form: `video: { mode: 'on-first-retry', size: { width: 640, height: 480 }, show: { actions: {...}, test: {...} } }`.
- Size: defaults to the viewport size scaled down to fit 800x800; the viewport video is placed in the top-left corner of the output, scaled down to fit if necessary; you may need to set the viewport size to match the desired video size.
- `show: { actions }` — each action is visually highlighted in the video with the element outline and an action-title subtitle; `duration` controls how long each annotation shows (defaults to `500` ms); example also sets `position: 'top-right'`, `fontSize: 14`.
- `show: { test }` — annotates the video with current test information with configurable `level` (example: `level: 'step'`, `position: 'top-left'`, `fontSize: 12`).
- Multi-page scenarios: `page.video()` → `await page.video().path()`.

Flags: Note on page — "the video is only available after the page or browser context is closed." DOC LAG (verified against the fetched release notes, not memory): this guide page lists only 4 modes and still uses `fontSize`; the release notes add modes `'on-all-retries'`, `'retain-on-first-failure'`, `'retain-on-failure-and-retries'` (1.61), `fps` and a CSS `style` option that replaces the now-deprecated `fontSize` (1.64), and VP9 encoding (1.64). The guide page itself mentions none of these.

### Touch events (legacy)
URL: https://playwright.dev/docs/touch-events
- Page title itself is "Touch events (legacy)": for apps that handle legacy touch events (swipe, pinch, tap) by manually dispatching `TouchEvent`s to the page.
- Uses `locator.dispatchEvent()` with Touch points as arguments: `'touchstart'`, `'touchmove'`, `'touchend'` with `{ touches, changedTouches, targetTouches }`.
- `locator.dispatchEvent()` does not set `Event.isTrusted`; if the page relies on it, "disable `isTrusted` check during the test".
- Touch point fields: `identifier`, `clientX`, `clientY`; more complex apps may also need `pageX/pageY/screenX/screenY`.
- Device emulation in the examples: `test.use({ ...devices['Pixel 7'] })`.
- Pan gesture helper `pan(locator, deltaX, deltaY, steps)` — computes element centre with `locator.evaluate()` + `getBoundingClientRect()`, default `steps` 5.
- Pinch gesture helper `pinch(locator, { deltaX, deltaY, steps, direction: 'in' | 'out' })` — two touch points equally distant from the centre; `touchend` dispatched with empty `touches/changedTouches/targetTouches`.
- Examples use `page.goto(url, { waitUntil: 'commit' })` and assert with `await expect(met).toHaveScreenshot()`.

Flags: "legacy" in the page title (legacy touch events). No other deprecation markers.

### Service Workers
URL: https://playwright.dev/docs/service-workers
- Warning: "Service workers are only supported on Chromium-based browsers."
- Note: for general network mocking/routing/interception see the Network guide first — this page is only for requests made by Service Workers themselves.
- Disable service workers: `use: { serviceWorkers: 'block' }` (`testOptions.serviceWorkers`) — "makes tests more predictable and performant".
- Access: `browserContext.serviceWorkers()`; wait for registration with `context.waitForEvent('serviceworker')`; event `browserContext.on('serviceworker')` fires BEFORE the worker has taken control, so wait for activation before `worker.evaluate()`.
- Implementation-agnostic activation wait: `page.evaluate()` using `navigator.serviceWorker.getRegistration()`, `registration.active?.state === 'activated'`, and the `controllerchange` event.
- Network requests made by the Service Worker are reported through BrowserContext: `browserContext.on('request')`, `on('requestfinished')`, `on('response')`, `on('requestfailed')`; `browserContext.route()` sees the request.
- `request.serviceWorker()` is set to the Service Worker instance and `request.frame()` will throw; `response.fromServiceWorker()` returns `true` when a page request was handled by the SW fetch handler.
- Event table (transparent SW example): two `browserContext.on('request')` events for `data.json` (one Frame-owned, one Service Worker-owned); only the Service Worker-owned request is routable via `browserContext.route()`.
- Routing only SW requests: `context.route('**', route => route.request().serviceWorker() ? route.fulfill({ contentType: 'text/plain', status: 200, body: 'from sw' }) : route.continue())`.
- Known limitation: requests for updated Service Worker main script code cannot be routed (github.com/microsoft/playwright/issues/14711).

Flags: Warning — Chromium-based browsers only. Caution — `request.frame()` / `response.frame()` throw if `request.serviceWorker()` is non-null. (The page no longer mentions the old `PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS` env var at all.)

### Chrome extensions
URL: https://playwright.dev/docs/chrome-extensions
- Note: "Extensions only work in Chromium when launched with a persistent context."
- Note: "Google Chrome and Microsoft Edge removed the command-line flags needed to side-load extensions, so use Chromium that comes bundled with Playwright."
- Launch: `chromium.launchPersistentContext(userDataDir, { channel: 'chromium', args: ['--disable-extensions-except=${pathToExtension}', '--load-extension=${pathToExtension}'] })`.
- `channel: 'chromium'` "allows to run extensions in headless mode"; alternatively launch headed.
- Manifest v3 service worker: `let [serviceWorker] = browserContext.serviceWorkers(); if (!serviceWorker) serviceWorker = await browserContext.waitForEvent('serviceworker');`.
- MV3 idle suspension: Chrome suspends MV3 service workers after ~30 seconds of inactivity; Playwright keeps the same `Worker` object alive (no new `'serviceworker'` event); new `evaluate()` calls during the restart window stall and then resume automatically.
- In-flight `evaluate()` at the exact moment of suspension throws `"Service worker restarted"`.
- Test fixtures pattern (`fixtures.ts`): `base.extend<{ context: BrowserContext; extensionId: string }>` — `context` fixture uses `chromium.launchPersistentContext('', {...})`; `extensionId` derived from `serviceWorker.url().split('/')[2]`.
- Testing the popup: `page.goto(`chrome-extension://${extensionId}/popup.html`)`.
- `export const expect = test.expect;` in the fixtures file.

Flags: "Use custom browser args at your own risk, as some of them may break Playwright functionality." Only Manifest v3 is shown (no MV2 / background page code on the page).

### WebView2
URL: https://playwright.dev/docs/webview2
- WebView2 is a WinForms control using Microsoft Edge to render web content; available on Windows 10 and Windows 11.
- Playwright connects with `browserType.connectOverCDP()` via Chrome DevTools Protocol: `playwright.chromium.connectOverCDP('http://localhost:9222')`, then `browser.contexts()[0]` and `context.pages()[0]`.
- Enable CDP: set env var `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS` with `--remote-debugging-port=9222`, or call `EnsureCoreWebView2Async` with `CoreWebView2EnvironmentOptions { AdditionalBrowserArguments = "--remote-debugging-port=9222" }` (9222 is just an example port).
- Readiness: wait for the `CoreWebView2InitializationCompleted` event (example prints "WebView2 initialized").
- Parallel isolation: by default all instances share one user data directory; set `WEBVIEW2_USER_DATA_FOLDER` (or use `EnsureCoreWebView2Async`) to a different folder per test.
- Fixture file `webView2Test.ts`: overrides `browser`, `context`, `page` fixtures via `base.extend`; spawns the app with `childProcess.spawn(EXECUTABLE_PATH, [], { shell: true, env: {...} })`; CDP port `10000 + testInfo.workerIndex`; user data dir per `testInfo.workerIndex`; cleanup with `taskkill /pid ... /T /F` and `fs.rmdirSync(userDataDir, { recursive: true })`.
- Tests import `{ test, expect }` from `./webView2Test`.
- Debugging: right-click → "Inspect" or F12 inside the WebView2 control, or `WebView2.CoreWebView2.OpenDevToolsWindow`; see the Playwright Debugging guide.

Flags: none.

### Component testing
URL: https://playwright.dev/docs/test-components
- NEW MODEL: "A component test is a regular Playwright end-to-end test that runs against a small story gallery page served by your own dev server. There is no dedicated component-testing runtime, no bundler integration and no extra npm packages — the built-in `fixtures.mount()` fixture of `@playwright/test` drives it all."
- Import from plain `@playwright/test`: `test('...', async ({ mount }) => { const component = await mount('components/Expandable/Stateful'); ... })`; `mount` returns a Locator for the gallery root.
- Three concepts: a **story** (wrapper component for one scenario; lives next to the component in `*.story.tsx` or `.ts`/`.jsx`/`.js`/`.vue`; each named export is one story), the **gallery** (a single page served by your dev server exposing `window.mount(params)` and `window.unmount()`, rendering into `#root`; framework-specific and owned by you), and the **`mount` fixture** (navigates to `testOptions.baseURL`, calls `window.mount()` with story id and props).
- Getting started step 1: `npx playwright init-skills`, then prompt the coding agent: "Set up component testing using the playwright-component-testing skill." The agent detects framework/bundler, implements the gallery, adds a Playwright project, writes first story and spec. Hand-written alternative: the installed skill has the spec in `references/gallery-spec.md`.
- Gallery contract: single page under `playwright/gallery/`; discovers `*.story.*` files; `window.mount({ story, props })` and `window.unmount()`; unknown story or render error rejects (surfaces as `mount()` throwing); reuses the rendering root so `component.update(props)` reconciles instead of remounting; imports global CSS; body of `window.mount` is the place for app-wide setup (equivalent of old `beforeMount`/`afterMount` hooks).
- Config (step 2): a project `{ name: 'components', testDir: './tests/components', use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:5173/playwright/gallery/index.html', serviceWorkers: 'block', reuseContext: true } }` plus `webServer: { command: 'npm run dev', url: '<gallery url>', reuseExistingServer: !process.env.CI }`.
- `reuseContext: true` reuses the browser context between tests in a worker ("a large speedup for component suites"); `serviceWorkers: 'block'` stops the app's own SW from shadowing `page.route()` mocks.
- Run: `npx playwright test --project=components`.
- Story ids are derived from the file path under `src/` without the `.story.*` extension plus export name, e.g. `components/Button/Primary`; any unique suffix also works: `mount('Button/Primary')`.
- Methodology: one export per scenario; stories live next to the component; the story owns providers/mock data/state/callbacks; the test owns only interactions and assertions.
- Pattern "Record state for assertions": the story provides callbacks and records outcomes into a hidden form (`<form hidden><input data-testid='expanded' readOnly value={String(expanded)} /></form>`); test asserts with `toHaveValue()` (web-first, retries). React and Vue (`defineComponent`, `h`, `ref`) examples.
- Per-test props: `mount<typeof WithTitle>('Button/WithTitle', { title: 'Hello' })` — `mount` is generic over the story; props must be plain serializable data.
- `component.update(newProps)` re-renders the same story on the existing root (state preserved); `component.unmount()`.
- Visual comparison: `await expect(await mount('Button/Primary')).toHaveScreenshot('primary.png')` — screenshot the returned root locator, not the page; each `mount()` navigates fresh.
- Network: use `page.route()` as usual, registered BEFORE `mount()` since mounting navigates; MSW users can start the worker (`setupWorker`) inside a story or decorator.
- Debugging stories: open the gallery URL and call `await window.mount({ story: 'components/Button/Primary' })` in the DevTools console.
- Migration table from `@playwright/experimental-ct-*`: `mount(<Button onClick={spy} />)` → stateful story + `toHaveValue()`; `component.update(<Button count={2} />)` → `component.update({ count: 2 })`; `beforeMount`/`afterMount` → body of gallery `window.mount` or story decorators; `hooksConfig` → props; `router` fixture / MSW handlers → `page.route()` or MSW in story; `playwright/index.html` → gallery `index.html`; `ctViteConfig`, `ctPort`, `ctTemplateDir` → "Gone"; `defineConfig` from the ct package → plain `defineConfig` from `@playwright/test`.
- Incremental migration: while pinned to Playwright 1.62, set up gallery + `components` project alongside the old CT project, port spec by spec, then drop `@playwright/experimental-ct-*`, `playwright/index.html`, `playwright/index.ts`, `playwright/.cache` and upgrade.
- FAQ: accessing component methods/instance is "neither recommended nor supported"; your bundler plugins/aliases/CSS keep working because your dev server serves the gallery; other frameworks (Svelte, Solid, ...) — implement the gallery contract.

Flags: Note on page — "The experimental `@playwright/experimental-ct-react`, `-ct-react17` and `-ct-vue` packages have been removed and are no longer published. If you are still on them, stay on Playwright 1.62 until you have followed the migration guide below." The page title is now plain "Component testing" (no "(experimental)"); the page calls the new approach "stable". Watch-outs listed by the page: story ids are strings (rename breaks at runtime, not compile time); per-test JSX is gone. (Release notes 1.59 separately record `@playwright/experimental-ct-svelte` removed; release notes 1.63 word it as "will no longer be updated".)

### Browsers
URL: https://playwright.dev/docs/browsers
- Each Playwright version needs specific browser binaries; re-run install after every update.
- Install: `npx playwright install` (default browsers), `npx playwright install webkit` (specific), `npx playwright install --help` (list supported browsers).
- System deps: `npx playwright install-deps`, `npx playwright install-deps chromium`, combined `npx playwright install --with-deps chromium`.
- Update: `npm install -D @playwright/test@latest` then `npx playwright install`; version check `npx playwright --version`.
- Projects config example: `chromium` (`devices['Desktop Chrome']`), `firefox` (`devices['Desktop Firefox']`), `webkit` (`devices['Desktop Safari']`), `Mobile Chrome` (`devices['Pixel 5']`), `Mobile Safari` (`devices['iPhone 12']`), `Google Chrome` (`channel: 'chrome'` or `'chrome-beta'`), `Microsoft Edge` (`devices['Desktop Edge']`, `channel: 'msedge'` or `'msedge-dev'`). "Playwright will run all projects by default."; `npx playwright test --project=firefox`.
- VS Code extension: select projects via checkboxes in the Playwright sidebar; default install config gives 3 projects (Chromium, Firefox, WebKit), first selected by default.
- Chromium: page says "by default, Playwright uses open source Chromium builds", Chromium N+1 ahead of Chrome N.
- Chromium headless shell: regular Chromium build for headed, separate "chromium headless shell" for headless. `npx playwright install --with-deps --only-shell` skips the full browser when only running headless (no `channel` specified).
- New headless mode: opt in with `channel: 'chromium'`; skip the shell download with `npx playwright install --with-deps --no-shell`. References issue #33566.
- Branded channels: `chrome`, `msedge`, `chrome-beta`, `msedge-beta`, `chrome-dev`, `msedge-dev`, `chrome-canary`, `msedge-canary`; not installed by default; Stable and Beta channels supported. Install with e.g. `npx playwright install msedge`.
- When to use branded browsers: Defaults (latest Chromium is best most of the time), Regression testing (`"chrome"` / `"msedge"`), Media codecs (Chromium lacks some licensed codecs), Enterprise policy (use bundled Chromium locally).
- Firefox: matches recent Firefox Stable; does NOT work with branded Firefox (relies on patches). WebKit: derived from latest WebKit main; does NOT work with branded Safari; for closest-to-Safari run WebKit on mac (e.g. video playback); codecs vary by OS.
- Proxy/firewall env vars: `HTTPS_PROXY`, `NODE_EXTRA_CA_CERTS` (for `self signed certificate in certificate chain`), `PLAYWRIGHT_DOWNLOAD_CONNECTION_TIMEOUT` (ms; actually an idle timeout, default 30 seconds); on Linux run `sudo HTTPS_PROXY=... npx playwright install-deps` as root.
- Artifact repository: `PLAYWRIGHT_DOWNLOAD_HOST`, and per-browser `PLAYWRIGHT_CHROMIUM_DOWNLOAD_HOST`, `PLAYWRIGHT_FIREFOX_DOWNLOAD_HOST`, `PLAYWRIGHT_WEBKIT_DOWNLOAD_HOST` (take precedence).
- Cache folders: `%USERPROFILE%\AppData\Local\ms-playwright` (Windows), `~/Library/Caches/ms-playwright` (macOS), `~/.cache/ms-playwright` (Linux). Override with `PLAYWRIGHT_BROWSERS_PATH=$HOME/pw-browsers` at install and at run time.
- Hermetic install: `PLAYWRIGHT_BROWSERS_PATH=0 npx playwright install` → `node_modules/playwright-core/.local-browsers`. `PLAYWRIGHT_BROWSERS_PATH` does not change the install path of Google Chrome / Microsoft Edge.
- Stale browser removal (garbage collection of unused versions); opt out with `PLAYWRIGHT_SKIP_BROWSER_GC=1` or `npx playwright install --no-remove`.
- `npx playwright install --list` (browsers from all Playwright installations on the machine); `npx playwright uninstall` (current installation); `npx playwright uninstall --all`.

Flags: Warnings — Enterprise Browser Policies may break launching Chrome/Edge (out of scope); Chrome/Edge use the new headless mode which differs from the default chromium headless shell ("expect different behavior in some cases"); installing Chrome/Edge via Playwright installs at the OS default global location "overriding your current browser installation". INCONSISTENCY to note: this page still says Playwright uses "open source Chromium builds", while release notes 1.57 state Playwright "now runs on Chrome for Testing builds rather than Chromium" (headed `chrome`, headless `chrome-headless-shell`), and 1.63 extends that to Linux arm64.

### Continuous Integration
URL: https://playwright.dev/docs/ci
- 3 steps: ensure the CI agent can run browsers (Docker image on Linux agents or install deps via CLI); `npm ci` + `npx playwright install --with-deps`; `npx playwright test`.
- Workers: "We recommend setting workers to "1" in CI environments to prioritize stability and reproducibility" — `workers: process.env.CI ? 1 : undefined`; powerful self-hosted CI may enable parallel tests; for wider parallelization use sharding.
- Global timeout (new section): "Always set a global timeout in CI." `globalTimeout: 60 * 60 * 1000` (`testConfig.globalTimeout`) so Playwright stops the run itself and reporters still produce a report; examples therefore set no job-level `timeout-minutes`; if you add one, keep it comfortably above `globalTimeout`.
- GitHub Actions "On push/pull_request": `.github/workflows/playwright.yml`, `runs-on: ubuntu-latest`, `actions/checkout@v6`, `actions/setup-node@v6` with `node-version: lts/*`, `npm ci`, `npx playwright install --with-deps`, `npx playwright test`, `actions/upload-artifact@v5` with `if: ${{ !cancelled() }}`, `name: playwright-report`, `path: playwright-report/`, `retention-days: 30`.
- GitHub Actions sharded: refers to the sharding doc (multiple machines + merging HTML reports).
- GitHub Actions via containers: `jobs.<job_id>.container` with `image: mcr.microsoft.com/playwright:v1.64.1-noble` and `options: --user 1001` (no browser install step needed).
- GitHub Actions on deployment: trigger `deployment_status`, `if: github.event.deployment_status.state == 'success'`, env `PLAYWRIGHT_TEST_BASE_URL: ${{ github.event.deployment_status.target_url }}` (Vercel-style).
- GitHub Actions Fail-Fast: `fetch-depth: 0` checkout, then `npx playwright test --only-changed=origin/$GITHUB_BASE_REF` on `pull_request` before the full run; `--only-changed` analyses the dependency graph, "is a heuristic and might miss tests", so always run the full suite afterwards.
- Docker: use the pre-built image; follow Recommended Docker Configuration.
- Azure Pipelines: Windows/macOS agents need no extra config; Linux agents use the Docker container or CLI deps. Tasks: `UseNode@1` with `version: '22'`, `npm ci`, `npx playwright install --with-deps`, `npx playwright test` with `env: CI: 'true'`. Report upload: `PublishTestResults@2` (`testResultsFormat: 'JUnit'`, `testResultsFiles: 'e2e-junit-results.xml'`, `searchFolder: 'test-results'`, `mergeTestResults: true`, `failTaskOnFailedTests: true`) and `PublishPipelineArtifact@1` (`targetPath: playwright-report`), `condition: succeededOrFailed()`; requires `reporter: [['junit', { outputFile: 'test-results/e2e-junit-results.xml' }]]`. Sharded: `strategy.matrix` with `project` and `shard: 1/3` etc. → `npx playwright test --project=$(project) --shard=$(shard)`. Containerized: `container: mcr.microsoft.com/playwright:v1.64.1-noble`.
- CircleCI: `executors: pw-noble-development: docker: - image: mcr.microsoft.com/playwright:v1.64.1-noble`; docker executor is 'medium' tier (2 cores) — overriding workers above the core count causes timeouts. Sharding is 0-indexed: `SHARD="$((${CIRCLE_NODE_INDEX}+1))"; npx playwright test --shard=${SHARD}/${CIRCLE_NODE_TOTAL}` with `parallelism: 4`.
- Jenkins: `agent { docker { image 'mcr.microsoft.com/playwright:v1.64.1-noble' } }`, `sh 'npm ci'`, `sh 'npx playwright test'`.
- Bitbucket Pipelines: `image: mcr.microsoft.com/playwright:v1.64.1-noble`.
- GitLab CI: `image: mcr.microsoft.com/playwright:v1.64.1-noble`; sharding with `parallel: 7` → `npx playwright test --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL`; or `parallel: matrix:` with `PROJECT: ['chromium', 'webkit']` and `SHARD: ['1/10', ...]` → `npx playwright test --project=$PROJECT --shard=$SHARD`.
- Google Cloud Build: `steps: - name: mcr.microsoft.com/playwright:v1.64.1-noble` with `env: - 'CI=true'`.
- Drone: `kind: pipeline`, `type: docker`, step `image: mcr.microsoft.com/playwright:v1.64.1-noble`, `commands: - npx playwright test`.
- Caching browsers: "Caching browser binaries is not recommended" (restore time comparable to download; Linux OS deps are not cacheable). If you still want to, cache the browser directories against a hash of the Playwright version.
- Debugging browser launches: `DEBUG=pw:browser npx playwright test` for `Error: Failed to launch browser`.
- Running headed on Linux requires Xvfb (pre-installed in the Docker image and GitHub Action): `xvfb-run npx playwright test`.

Flags: Discouraged — caching browser binaries. Recommendation — `workers: 1` on CI and always set `globalTimeout`. All image tags on this page read `v1.64.1-noble` (the page lags the 1.65 release notes / npm `latest`). CI providers named: GitHub Actions, Docker, Azure Pipelines, CircleCI, Jenkins, Bitbucket Pipelines, GitLab CI, Google Cloud Build, Drone.

### Docker
URL: https://playwright.dev/docs/docker
- `Dockerfile.noble` image includes Playwright browsers and browser system dependencies; "The Playwright package/dependency is not included in the image and should be installed separately."
- Published to Microsoft Artifact Registry: `docker pull mcr.microsoft.com/playwright:v1.64.1-noble`.
- Info: image is "for testing and development purposes only. It is not recommended to use this Docker image to visit untrusted websites."
- Default user is `root`, which disables the Chromium sandbox. E2E on trusted sites: `docker run -it --rm --ipc=host mcr.microsoft.com/playwright:v1.64.1-noble /bin/bash`.
- Crawling/scraping untrusted sites: `docker run -it --rm --ipc=host --user pwuser --security-opt seccomp=seccomp_profile.json mcr.microsoft.com/playwright:v1.64.1-noble /bin/bash`; `seccomp_profile.json` allows `clone`, `setns`, `unshare` (`SCMP_ACT_ALLOW`); use `adduser` when using it as a base image.
- Recommended Docker configuration: `--init` (avoid PID=1 zombie processes), `--ipc=host` (Chromium otherwise can run out of memory and crash), `docker run --cap-add=SYS_ADMIN` for weird Chromium launch errors when developing locally.
- Remote connection (Playwright Server in Docker): `docker run -p 3000:3000 --rm --init -it --workdir /home/pwuser --user pwuser mcr.microsoft.com/playwright:v1.64.1-noble /bin/sh -c "npx -y playwright@1.64.1 run-server --port 3000 --host 0.0.0.0"`.
- Connect: `PW_TEST_CONNECT_WS_ENDPOINT=ws://127.0.0.1:3000/ npx playwright test`, or `playwright['chromium'].connect('ws://127.0.0.1:3000/')` (`browserType.connect()`).
- Reaching host servers from the container: `--add-host=hostmachine:host-gateway`; tests use `hostmachine` instead of `localhost`.
- Note: Playwright version in tests must match the version in the container when running remotely.
- noVNC + GitHub Codespaces: `.devcontainer/devcontainer.json` with `"image": "mcr.microsoft.com/playwright:v1.64.1-noble"`, `"forwardPorts": [6080]`, `"features": { "desktop-lite": { "webPort": "6080" } }` — record tests, pick selectors, use codegen in the container.
- Image tags: `:v1.64.1` and `:v1.64.1-noble` (Ubuntu 24.04 LTS Noble Numbat), `:v1.64.1-jammy` (Ubuntu 22.04 LTS Jammy Jellyfish), `:v1.64.1-resolute` (Ubuntu 26.04 LTS Resolute Raccoon).
- Base images: Ubuntu 26.04 (`resolute`), 24.04 (`noble`), 22.04 (`jammy`).
- Alpine: not supported — Firefox and WebKit builds are for glibc; musl-based distributions are not supported.
- Build your own image: `FROM node:26-bookworm` + `RUN npx -y playwright@1.64.1 install --with-deps`.

Flags: Note — "always pin your Docker image to a specific version"; a version mismatch between image and project means Playwright cannot locate browser executables. Not recommended for untrusted websites. Alpine/musl unsupported. No `focal` (Ubuntu 20.04) tag is listed. Page pins `v1.64.1` although release notes top entry is 1.65.

### Selenium Grid (experimental)
URL: https://playwright.dev/docs/selenium-grid
- Playwright can connect to a Selenium Grid Hub running Selenium 4 to launch Google Chrome or Microsoft Edge (only those two).
- Works because Selenium 4 exposes the Chrome DevTools Protocol websocket; if Selenium drops this, Playwright stops working with it.
- Connect: `SELENIUM_REMOTE_URL=http://<selenium-hub-ip>:4444 npx playwright test` — no code change; works with the test runner or `browserType.launch()`.
- Distributed grid: nodes must register with an accessible address — set `SE_NODE_GRID_URL="http://<selenium-hub-ip>:4444"` when starting nodes (`java -jar selenium-server-<version>.jar node`).
- Extra capabilities: `SELENIUM_REMOTE_CAPABILITIES` (JSON-serialized), e.g. `"{'mygrid:options':{os:'windows',username:'John',password:'secure'}}"`.
- Extra headers: `SELENIUM_REMOTE_HEADERS` (JSON-serialized), e.g. `"{'Authorization':'Basic b64enc'}"`.
- Detailed logs: `DEBUG=pw:browser*`.
- Selenium Docker standalone: `docker run -d -p 4444:4444 --shm-size="2g" -e SE_NODE_GRID_URL="http://localhost:4444" selenium/standalone-chromium:latest`.
- Hub and nodes: `selenium/hub:4.25.0` on ports `4442-4444`, `selenium/node-chromium:4.25.0` with `SE_EVENT_BUS_HOST`, `SE_EVENT_BUS_PUBLISH_PORT=4442`, `SE_EVENT_BUS_SUBSCRIBE_PORT=4443`, `SE_NODE_GRID_URL`.
- Selenium 3: best-effort only — Playwright tries to connect to the grid node directly; nodes must be directly accessible.

Flags: EXPERIMENTAL (in the title; "prioritized accordingly"). Warning — "There is a risk of Playwright integration with Selenium Grid Hub breaking in the future."

### Canary releases
URL: https://playwright.dev/docs/canary-releases
- Playwright for Node.js has a canary release system, published daily on the `next` npm tag.
- npm dist tags: `latest` (stable releases), `next` (published daily, for any code-related commit on `main`), `beta` (after a release branch is cut, usually a week before a stable release; each commit published).
- Install: `npm install -D @playwright/test@next`.
- Note: canary passes all automated tests and is used to test the HTML report, Trace Viewer and Playwright Inspector — using it in production "might seem risky, but in practice, it's not".
- Docs: stable and `next` documentation are on playwright.dev; to see `next` docs "press Shift on the keyboard `5` times".

Flags: none.

### Supported languages
URL: https://playwright.dev/docs/languages
- Multiple languages share the same underlying implementation; all core browser-automation features are supported in every language, testing-ecosystem integration differs.
- JavaScript and TypeScript: Playwright for Node.js has its own test runner (parallelization, screenshot assertions, html reporter, automatic tracing).
- Python: the Playwright Pytest plugin is the recommended way to run end-to-end tests.
- Java: any testing framework such as JUnit or TestNG.
- .NET: MSTest, NUnit, xUnit, and xUnit v3 base classes.
- Advice: pick the test runner recommended for each language.

Flags: none.

### Migrating from Protractor
URL: https://playwright.dev/docs/protractor
- Principles: no "webdriver-manager"/Selenium; Protractor `ElementFinder` ⇄ Playwright Test `Locator`; `waitForAngular` ⇄ auto-waiting; "Don't forget to await in Playwright Test".
- Cheat sheet: `element(by.buttonText('...'))` → `page.locator('button, input[type="button"], input[type="submit"] >> text="..."')`; `by.css` → `page.locator('...')`; `by.cssContainingText('..1..', '..2..')` → `page.locator('..1.. >> text=..2..')`; `by.id` → `page.locator('#...')`; `by.model` → `page.locator('[ng-model="..."]')`; `by.repeater` → `page.locator('[ng-repeat="..."]')`; `by.xpath` → `page.locator('xpath=...')`; `element.all` → `page.locator`; `browser.get(url)` → `await page.goto(url)`; `browser.getCurrentUrl()` → `page.url()`.
- Example migration: `expect(todoList.count()).toEqual(3)` → `await expect(todoList).toHaveCount(3)`; `todoList.get(2).getText()` → `await expect(todoList.nth(2)).toHaveText('first test', { useInnerText: true })`; `.sendKeys()` → `.fill()`.
- Highlights: explicit import of `test` and `expect`; async test function; `page` fixture; almost all calls are awaited; `page.locator()` is one of the few sync methods.
- Polyfilling `waitForAngular`: (a) via `protractor/built/clientsidescripts.js` and `page.evaluate()`; (b) simpler Angular 2+ version using `window.getAllAngularTestabilities()` and `testability.whenStable`.
- "Super powers" list: zero-configuration TypeScript, all web engines, multiple origins/(i)frames/tabs/contexts, parallel, built-in artifacts; bundled tools Playwright Inspector, Code generation, Tracing.

Flags: none marked. (Cheat sheet still uses the `>> text=` chained selector syntax.)

### Migrating from Puppeteer
URL: https://playwright.dev/docs/puppeteer
- Principles: most Puppeteer APIs can be used as is; ElementHandle is discouraged — use Locator objects and web-first assertions; Playwright is cross-browser; "You probably don't need explicit wait".
- Cheat sheet (launch/context): `puppeteer.launch()` → `playwright.chromium.launch()`; `{product: 'firefox'}` → `playwright.firefox.launch()`; WebKit → `playwright.webkit.launch()`; `browser.createIncognitoBrowserContext(...)` → `browser.newContext(...)`; `page.setViewport(...)` → `page.setViewportSize(...)`.
- Cheat sheet (waits): `page.waitForXPath(...)` → `page.waitForSelector(XPathSelector)`; `page.waitForNetworkIdle(...)` → `page.waitForLoadState('networkidle')`; `waitUntil: 'networkidle2'` → `'networkidle'` ("in most cases it is not useful, thanks to auto-waiting").
- Cheat sheet (elements): `page.$eval(...)` → assertions; `page.$(...)` and `page.$x(...)` → "Discouraged, use Locators instead"; `page.click(selector)` → `page.locator(selector).click()`; `focus`/`hover`/`tap` likewise; `page.select(selector, values)` → `.selectOption(values)`; `page.type(selector, ...)` → `.fill(...)`; checkbox/radio → `.check()` / `.uncheck()`.
- Files: `page.waitForFileChooser(...)` + `elementHandle.uploadFile(...)` → `page.locator(selector).setInputFiles(...)`.
- Cookies: `page.cookies([...urls])` → `browserContext.cookies([urls])`; `page.deleteCookie(...)` → `browserContext.clearCookies()`; `page.setCookie(...)` → `browserContext.addCookies(cookies)`.
- Network interception: `page.route()`.
- `page.waitForNavigation` and `page.waitForSelector` remain but are often unnecessary due to auto-waiting.
- Locators are strict: operations implying a single target element throw if more than one element matches.
- Test example: Jest `beforeAll`/`afterAll` + `page.$eval` → `test('...', async ({ page }) => ...)` with `await expect(titleLocator).toContainText(...)`; to reuse one Page across tests, create it in `test.beforeAll()` and close in `test.afterAll()`.

Flags: Discouraged — ElementHandle, `page.$()`, `page.$x()`, `page.$eval()` for assertions.

### Migrating from Testing Library
URL: https://playwright.dev/docs/testing-library
- Scope: migration to Playwright's component testing from DOM Testing Library, React Testing Library and Vue Testing Library; for e2e replace `await mount` with `await page.goto('http://localhost:3000/')`.
- Now written against the story/gallery model: "Where Testing Library calls `render()` inline in the test, Playwright moves that setup into the story and refers to it by id from the test."
- Concept map: screen → page and component; queries → locators; async helpers → assertions; user events → actions.
- Cheat sheet: `user.click(screen.getByText(...))` → `component.getByText(...).click()`; `user.type(screen.getByLabelText('Password'), 'secret')` → `component.getByLabel('Password').fill('secret')`; `getByLabelText` → `getByLabel`; `queryByPlaceholderText` → `getByPlaceholder`; `findByText` → `getByText`; `getByTestId` → `getByTestId`; `getByRole('button', { pressed: true })` same.
- `render(<Component />)` → a story export + `await mount('Component/Default')`; `unmount` → `await component.unmount()`; `rerender` → `await component.update(props)`.
- Example: story file `src/pages/SignInPage.story.tsx` (`export const Default = () => <SignInPage />`), test `mount('pages/SignInPage/Default')`; `toBeInTheDocument()` → `await expect(...).toBeVisible()`.
- Import everything from `@playwright/test` for both component and e2e tests; fixtures `page` and `mount`.
- Migrating queries: all `getBy...`/`findBy...`/`queryBy...` and multi-element variants become `component.getBy...` locators that auto-wait and retry.
- Replacing `waitFor` / `waitForElementToBeRemoved`: `await expect(...).toBeVisible()` / `toBeHidden()`; otherwise `expect.poll(async () => ...).toBe(200)`.
- Replacing `within`: chain locators — `component.getByTestId('messages').getByText('hello')` (`locator.locator()`).
- Bundled tools listed: VS Code integration, UI mode (time travel + watch mode), Playwright Inspector, Code generation, Tracing.

Flags: none marked. (No reference to `@playwright/experimental-ct-*` imports anywhere on the page.)


Section 4 continues in section 6 for `test-agents`, `getting-started-mcp` and `getting-started-cli`. `release-notes` is section 2.

---

## 5. API class list



Sidebar groups exactly as shown: **Playwright Test**, **Playwright Library**, **Classes**, **Assertions**, **Test Runner**, **Test Reporter**, **Experimental**. Member names below are the `###` headings on each class page, split by the page's own `## Methods / Properties / Events / Deprecated` sections. "Deprecated" here is the page's section title; it contains both members labelled Deprecated and members labelled Discouraged.


### Playwright Test (entry)

- **Playwright Test** — https://playwright.dev/docs/api/class-test
  - Methods (23): `test`, `test.abort`, `test.afterAll`, `test.afterEach`, `test.beforeAll`, `test.beforeEach`, `test.describe`, `test.describe.configure`, `test.describe.fixme`, `test.describe.only`, `test.describe.skip`, `test.extend`, `test.fail`, `test.fail.only`, `test.fixme`, `test.info`, `test.only`, `test.setTimeout`, `test.skip`, `test.slow`, `test.step`, `test.step.skip`, `test.use`
  - Properties (1): `test.expect`
  - Deprecated (4): `test.describe.parallel`, `test.describe.parallel.only`, `test.describe.serial`, `test.describe.serial.only`

### Playwright Library (entry)

- **Playwright Library** — https://playwright.dev/docs/api/class-playwright
  - Properties (7): `chromium`, `devices`, `errors`, `firefox`, `request`, `selectors`, `webkit`

### Classes

- **APIRequest** — https://playwright.dev/docs/api/class-apirequest
  - Methods (1): `newContext`
- **APIRequestContext** — https://playwright.dev/docs/api/class-apirequestcontext
  - Methods (12): `addCookies`, `clearCookies`, `cookies`, `delete`, `dispose`, `fetch`, `get`, `head`, `patch`, `post`, `put`, `storageState`
  - Properties (1): `tracing`
- **APIResponse** — https://playwright.dev/docs/api/class-apiresponse
  - Methods (13): `body`, `dispose`, `headers`, `headersArray`, `json`, `ok`, `securityDetails`, `serverAddr`, `status`, `statusText`, `text`, `timing`, `url`
- **Browser** — https://playwright.dev/docs/api/class-browser
  - Methods (13): `bind`, `browserType`, `close`, `contexts`, `isConnected`, `newBrowserCDPSession`, `newContext`, `newPage`, `removeAllListeners`, `startTracing`, `stopTracing`, `unbind`, `version`
  - Events (2): `on('context')`, `on('disconnected')`
- **BrowserContext** — https://playwright.dev/docs/api/class-browsercontext
  - Methods (30): `addCookies`, `addInitScript`, `browser`, `clearCookies`, `clearPermissions`, `close`, `cookies`, `exposeBinding`, `exposeFunction`, `grantPermissions`, `isClosed`, `newCDPSession`, `newPage`, `pages`, `removeAllListeners`, `route`, `routeFromHAR`, `routeWebSocket`, `serviceWorkers`, `setDefaultNavigationTimeout`, `setDefaultTimeout`, `setExtraHTTPHeaders`, `setGeolocation`, `setHTTPCredentials`, `setOffline`, `setStorageState`, `storageState`, `unroute`, `unrouteAll`, `waitForEvent`
  - Properties (5): `clock`, `credentials`, `debugger`, `request`, `tracing`
  - Events (17): `on('close')`, `on('console')`, `on('dialog')`, `on('dialogclosed')`, `on('download')`, `on('frameattached')`, `on('framedetached')`, `on('framenavigated')`, `on('page')`, `on('pageclose')`, `on('pageload')`, `on('request')`, `on('requestfailed')`, `on('requestfinished')`, `on('response')`, `on('serviceworker')`, `on('weberror')`
  - Deprecated (2): `on('backgroundpage')`, `backgroundPages`
- **BrowserServer** — https://playwright.dev/docs/api/class-browserserver
  - Methods (4): `close`, `kill`, `process`, `wsEndpoint`
  - Events (1): `on('close')`
- **BrowserType** — https://playwright.dev/docs/api/class-browsertype
  - Methods (7): `connect`, `connectOverCDP`, `executablePath`, `launch`, `launchPersistentContext`, `launchServer`, `name`
- **CDPSession** — https://playwright.dev/docs/api/class-cdpsession
  - Methods (2): `detach`, `send`
  - Events (2): `on('close')`, `on('event')`
- **Clock** — https://playwright.dev/docs/api/class-clock
  - Methods (7): `fastForward`, `install`, `pauseAt`, `resume`, `runFor`, `setFixedTime`, `setSystemTime`
- **ConsoleMessage** — https://playwright.dev/docs/api/class-consolemessage
  - Methods (7): `args`, `location`, `page`, `text`, `timestamp`, `type`, `worker`
- **Coverage** — https://playwright.dev/docs/api/class-coverage
  - Methods (4): `startCSSCoverage`, `startJSCoverage`, `stopCSSCoverage`, `stopJSCoverage`
- **Credentials** — https://playwright.dev/docs/api/class-credentials
  - Methods (4): `create`, `delete`, `get`, `install`
- **Debugger** — https://playwright.dev/docs/api/class-debugger
  - Methods (5): `next`, `pausedDetails`, `requestPause`, `resume`, `runTo`
  - Events (1): `on('pausedstatechanged')`
- **Dialog** — https://playwright.dev/docs/api/class-dialog
  - Methods (6): `accept`, `defaultValue`, `dismiss`, `message`, `page`, `type`
- **Disposable** — https://playwright.dev/docs/api/class-disposable
  - Methods (1): `dispose`
- **Download** — https://playwright.dev/docs/api/class-download
  - Methods (9): `cancel`, `createReadStream`, `delete`, `failure`, `page`, `path`, `saveAs`, `suggestedFilename`, `url`
- **ElementHandle** — https://playwright.dev/docs/api/class-elementhandle — CLASS-LEVEL DISCOURAGED: "The use of ElementHandle is discouraged, use Locator objects and web-first assertions instead."
  - Methods (4): `boundingBox`, `contentFrame`, `ownerFrame`, `waitForElementState`
  - Deprecated (33): `$`, `$$`, `$eval`, `$$eval`, `check`, `click`, `dblclick`, `dispatchEvent`, `fill`, `focus`, `getAttribute`, `hover`, `innerHTML`, `innerText`, `inputValue`, `isChecked`, `isDisabled`, `isEditable`, `isEnabled`, `isHidden`, `isVisible`, `press`, `screenshot`, `scrollIntoViewIfNeeded`, `selectOption`, `selectText`, `setChecked`, `setInputFiles`, `tap`, `textContent`, `type`, `uncheck`, `waitForSelector`
- **FileChooser** — https://playwright.dev/docs/api/class-filechooser
  - Methods (4): `element`, `isMultiple`, `page`, `setFiles`
- **Frame** — https://playwright.dev/docs/api/class-frame
  - Methods (29): `addScriptTag`, `addStyleTag`, `childFrames`, `content`, `dragAndDrop`, `evaluate`, `evaluateHandle`, `frameElement`, `frameLocator`, `getByAltText`, `getByLabel`, `getByPlaceholder`, `getByRole`, `getByTestId`, `getByText`, `getByTitle`, `goto`, `isDetached`, `isEnabled`, `locator`, `name`, `page`, `parentFrame`, `setContent`, `title`, `url`, `waitForFunction`, `waitForLoadState`, `waitForURL`
  - Properties (1): `webmcp`
  - Deprecated (31): `$`, `$$`, `$eval`, `$$eval`, `check`, `click`, `dblclick`, `dispatchEvent`, `fill`, `focus`, `getAttribute`, `hover`, `innerHTML`, `innerText`, `inputValue`, `isChecked`, `isDisabled`, `isEditable`, `isHidden`, `isVisible`, `press`, `selectOption`, `setChecked`, `setInputFiles`, `tap`, `textContent`, `type`, `uncheck`, `waitForNavigation`, `waitForSelector`, `waitForTimeout`
- **FrameLocator** — https://playwright.dev/docs/api/class-framelocator
  - Methods (10): `frameLocator`, `getByAltText`, `getByLabel`, `getByPlaceholder`, `getByRole`, `getByTestId`, `getByText`, `getByTitle`, `locator`, `owner`
  - Deprecated (3): `first`, `last`, `nth`
- **JSHandle** — https://playwright.dev/docs/api/class-jshandle
  - Methods (7): `asElement`, `dispose`, `evaluate`, `evaluateHandle`, `getProperties`, `getProperty`, `jsonValue`
- **Keyboard** — https://playwright.dev/docs/api/class-keyboard
  - Methods (5): `down`, `insertText`, `press`, `type`, `up`
- **Locator** — https://playwright.dev/docs/api/class-locator
  - Methods (69): `all`, `allInnerTexts`, `allTextContents`, `and`, `ariaSnapshot`, `ariaSnapshotJSON`, `blur`, `boundingBox`, `check`, `clear`, `click`, `contentFrame`, `count`, `dblclick`, `describe`, `description`, `dispatchEvent`, `dragTo`, `drop`, `evaluate`, `evaluateAll`, `evaluateHandle`, `fill`, `filter`, `first`, `focus`, `frameLocator`, `getAttribute`, `getByAltText`, `getByLabel`, `getByPlaceholder`, `getByRole`, `getByTestId`, `getByText`, `getByTitle`, `hideHighlight`, `highlight`, `hover`, `innerHTML`, `innerText`, `inputValue`, `isChecked`, `isDisabled`, `isEditable`, `isEnabled`, `isHidden`, `isVisible`, `last`, `locator`, `normalize`, `nth`, `or`, `page`, `press`, `pressSequentially`, `screenshot`, `scrollIntoViewIfNeeded`, `selectOption`, `selectText`, `setChecked`, `setInputFiles`, `tap`, `textContent`, `toString`, `uncheck`, `visible`, `waitFor`, `waitForFunction`, `within`
  - Deprecated (3): `elementHandle`, `elementHandles`, `type`
- **Logger** — https://playwright.dev/docs/api/class-logger — CLASS-LEVEL DEPRECATED: "This class is deprecated. The logs pumped through this class are incomplete. Please use tracing instead."
  - Methods (2): `isEnabled`, `log`
- **Mouse** — https://playwright.dev/docs/api/class-mouse
  - Methods (6): `click`, `dblclick`, `down`, `move`, `up`, `wheel`
- **Page** — https://playwright.dev/docs/api/class-page
  - Methods (70): `addInitScript`, `addLocatorHandler`, `addScriptTag`, `addStyleTag`, `ariaSnapshot`, `ariaSnapshotJSON`, `bringToFront`, `cancelPickLocator`, `clearConsoleMessages`, `clearPageErrors`, `close`, `consoleMessages`, `content`, `context`, `dragAndDrop`, `emulateMedia`, `evaluate`, `evaluateHandle`, `exposeBinding`, `exposeFunction`, `frame`, `frameLocator`, `frames`, `getByAltText`, `getByLabel`, `getByPlaceholder`, `getByRef`, `getByRole`, `getByTestId`, `getByText`, `getByTitle`, `goBack`, `goForward`, `goto`, `hideHighlight`, `isClosed`, `locator`, `mainFrame`, `opener`, `pageErrors`, `pause`, `pdf`, `pickLocator`, `reload`, `removeAllListeners`, `removeLocatorHandler`, `requestGC`, `requests`, `route`, `routeFromHAR`, `routeWebSocket`, `screenshot`, `setContent`, `setDefaultNavigationTimeout`, `setDefaultTimeout`, `setExtraHTTPHeaders`, `setViewportSize`, `title`, `unroute`, `unrouteAll`, `url`, `video`, `viewportSize`, `waitForEvent`, `waitForFunction`, `waitForLoadState`, `waitForRequest`, `waitForResponse`, `waitForURL`, `workers`
  - Properties (10): `clock`, `coverage`, `keyboard`, `localStorage`, `mouse`, `request`, `screencast`, `sessionStorage`, `touchscreen`, `webmcp`
  - Events (20): `on('close')`, `on('console')`, `on('crash')`, `on('dialog')`, `on('dialogclosed')`, `on('domcontentloaded')`, `on('download')`, `on('filechooser')`, `on('frameattached')`, `on('framedetached')`, `on('framenavigated')`, `on('load')`, `on('pageerror')`, `on('popup')`, `on('request')`, `on('requestfailed')`, `on('requestfinished')`, `on('response')`, `on('websocket')`, `on('worker')`
  - Deprecated (32): `$`, `$$`, `$eval`, `$$eval`, `check`, `click`, `dblclick`, `dispatchEvent`, `fill`, `focus`, `getAttribute`, `hover`, `innerHTML`, `innerText`, `inputValue`, `isChecked`, `isDisabled`, `isEditable`, `isEnabled`, `isHidden`, `isVisible`, `press`, `selectOption`, `setChecked`, `setInputFiles`, `tap`, `textContent`, `type`, `uncheck`, `waitForNavigation`, `waitForSelector`, `waitForTimeout`
- **Request** — https://playwright.dev/docs/api/class-request
  - Methods (20): `allHeaders`, `existingResponse`, `failure`, `frame`, `headerValue`, `headers`, `headersArray`, `isNavigationRequest`, `method`, `postData`, `postDataBuffer`, `postDataJSON`, `redirectedFrom`, `redirectedTo`, `resourceType`, `response`, `serviceWorker`, `sizes`, `timing`, `url`
- **Response** — https://playwright.dev/docs/api/class-response
  - Methods (19): `allHeaders`, `body`, `finished`, `frame`, `fromServiceWorker`, `headerValue`, `headerValues`, `headers`, `headersArray`, `httpVersion`, `json`, `ok`, `request`, `securityDetails`, `serverAddr`, `status`, `statusText`, `text`, `url`
- **Route** — https://playwright.dev/docs/api/class-route
  - Methods (6): `abort`, `continue`, `fallback`, `fetch`, `fulfill`, `request`
- **Screencast** — https://playwright.dev/docs/api/class-screencast
  - Methods (8): `hideActions`, `hideOverlays`, `showActions`, `showChapter`, `showOverlay`, `showOverlays`, `start`, `stop`
- **Selectors** — https://playwright.dev/docs/api/class-selectors
  - Methods (2): `register`, `setTestIdAttribute`
- **TimeoutError** — https://playwright.dev/docs/api/class-timeouterror

- **Touchscreen** — https://playwright.dev/docs/api/class-touchscreen
  - Methods (1): `tap`
- **Tracing** — https://playwright.dev/docs/api/class-tracing
  - Methods (8): `group`, `groupEnd`, `start`, `startChunk`, `startHar`, `stop`, `stopChunk`, `stopHar`
- **Video** — https://playwright.dev/docs/api/class-video
  - Methods (3): `delete`, `path`, `saveAs`
- **WebError** — https://playwright.dev/docs/api/class-weberror
  - Methods (3): `error`, `location`, `page`
- **WebMCP** — https://playwright.dev/docs/api/class-webmcp
  - Methods (2): `callTool`, `tools`
- **WebSocket** — https://playwright.dev/docs/api/class-websocket
  - Methods (3): `isClosed`, `url`, `waitForEvent`
  - Events (4): `on('close')`, `on('framereceived')`, `on('framesent')`, `on('socketerror')`
- **WebSocketRoute** — https://playwright.dev/docs/api/class-websocketroute
  - Methods (7): `close`, `connectToServer`, `onClose`, `onMessage`, `protocols`, `send`, `url`
- **WebStorage** — https://playwright.dev/docs/api/class-webstorage
  - Methods (5): `clear`, `getItem`, `items`, `removeItem`, `setItem`
- **Worker** — https://playwright.dev/docs/api/class-worker
  - Methods (4): `evaluate`, `evaluateHandle`, `url`, `waitForEvent`
  - Events (2): `on('close')`, `on('console')`

### Assertions

- **APIResponseAssertions** — https://playwright.dev/docs/api/class-apiresponseassertions
  - Methods (1): `toBeOK`
  - Properties (1): `not`
- **GenericAssertions** — https://playwright.dev/docs/api/class-genericassertions
  - Methods (32): `any`, `anything`, `arrayContaining`, `arrayOf`, `closeTo`, `objectContaining`, `stringContaining`, `stringMatching`, `toBe`, `toBeCloseTo`, `toBeDefined`, `toBeFalsy`, `toBeGreaterThan`, `toBeGreaterThanOrEqual`, `toBeInstanceOf`, `toBeLessThan`, `toBeLessThanOrEqual`, `toBeNaN`, `toBeNull`, `toBeTruthy`, `toBeUndefined`, `toContain(expected)`, `toContain(expected)`, `toContainEqual`, `toEqual`, `toHaveLength`, `toHaveProperty`, `toMatch`, `toMatchObject`, `toStrictEqual`, `toThrow`, `toThrowError`
  - Properties (3): `not`, `rejects`, `resolves`
- **LocatorAssertions** — https://playwright.dev/docs/api/class-locatorassertions
  - Methods (30): `toBeAttached`, `toBeChecked`, `toBeDisabled`, `toBeEditable`, `toBeEmpty`, `toBeEnabled`, `toBeFocused`, `toBeHidden`, `toBeInViewport`, `toBeVisible`, `toContainClass`, `toContainText`, `toHaveAccessibleDescription`, `toHaveAccessibleErrorMessage`, `toHaveAccessibleName`, `toHaveAttribute(name, value)`, `toHaveAttribute(name)`, `toHaveClass`, `toHaveCount`, `toHaveCSS`, `toHaveId`, `toHaveJSProperty`, `toHaveRole`, `toHaveScreenshot(name)`, `toHaveScreenshot(options)`, `toHaveText`, `toHaveValue`, `toHaveValues`, `toMatchAriaSnapshot(expected)`, `toMatchAriaSnapshot(options)`
  - Properties (1): `not`
- **PageAssertions** — https://playwright.dev/docs/api/class-pageassertions
  - Methods (6): `toHaveScreenshot(name)`, `toHaveScreenshot(options)`, `toHaveTitle`, `toHaveURL`, `toMatchAriaSnapshot(expected)`, `toMatchAriaSnapshot(options)`
  - Properties (1): `not`
- **PlaywrightAssertions** — https://playwright.dev/docs/api/class-playwrightassertions
  - Methods (4): `expect(response)`, `expect(value)`, `expect(locator)`, `expect(page)`
- **SnapshotAssertions** — https://playwright.dev/docs/api/class-snapshotassertions
  - Methods (2): `toMatchSnapshot(name)`, `toMatchSnapshot(options)`

### Test Runner

- **Fixtures** — https://playwright.dev/docs/api/class-fixtures
  - Methods (1): `mount`
  - Properties (5): `browser`, `browserName`, `context`, `page`, `request`
- **FullConfig** — https://playwright.dev/docs/api/class-fullconfig
  - Properties (26): `argv`, `configFile`, `failOnFlakyTests`, `filteredProjects`, `forbidOnly`, `fullyParallel`, `globalSetup`, `globalTeardown`, `globalTimeout`, `grep`, `grepInvert`, `maxFailures`, `metadata`, `preserveOutput`, `projects`, `quiet`, `reportSlowTests`, `reporter`, `rootDir`, `shard`, `tags`, `updateSnapshots`, `updateSourceMethod`, `version`, `webServer`, `workers`
- **FullProject** — https://playwright.dev/docs/api/class-fullproject
  - Properties (16): `dependencies`, `grep`, `grepInvert`, `ignoreSnapshots`, `metadata`, `name`, `outputDir`, `repeatEach`, `retries`, `snapshotDir`, `teardown`, `testDir`, `testIgnore`, `testMatch`, `timeout`, `use`
- **Location** — https://playwright.dev/docs/api/class-location
  - Properties (3): `column`, `file`, `line`
- **Playwright Test** — https://playwright.dev/docs/api/class-test
  - Methods (23): `test`, `test.abort`, `test.afterAll`, `test.afterEach`, `test.beforeAll`, `test.beforeEach`, `test.describe`, `test.describe.configure`, `test.describe.fixme`, `test.describe.only`, `test.describe.skip`, `test.extend`, `test.fail`, `test.fail.only`, `test.fixme`, `test.info`, `test.only`, `test.setTimeout`, `test.skip`, `test.slow`, `test.step`, `test.step.skip`, `test.use`
  - Properties (1): `test.expect`
  - Deprecated (4): `test.describe.parallel`, `test.describe.parallel.only`, `test.describe.serial`, `test.describe.serial.only`
- **TestConfig** — https://playwright.dev/docs/api/class-testconfig
  - Properties (38): `build`, `captureGitInfo`, `expect`, `failOnFlakyTests`, `forbidOnly`, `fullyParallel`, `globalSetup`, `globalTeardown`, `globalTimeout`, `grep`, `grepInvert`, `ignoreSnapshots`, `maxFailures`, `metadata`, `name`, `outputDir`, `preserveOutput`, `projects`, `quiet`, `repeatEach`, `reportSlowTests`, `reporter`, `respectGitIgnore`, `retries`, `retryStrategy`, `shard`, `snapshotPathTemplate`, `tag`, `testDir`, `testIgnore`, `testMatch`, `timeout`, `tsconfig`, `updateSnapshots`, `updateSourceMethod`, `use`, `webServer`, `workers`
  - Deprecated (1): `snapshotDir`
- **TestInfo** — https://playwright.dev/docs/api/class-testinfo
  - Methods (12): `attach`, `fail()`, `fail(condition)`, `fixme()`, `fixme(condition)`, `outputPath`, `setTimeout`, `skip()`, `skip(condition)`, `slow()`, `slow(condition)`, `snapshotPath`
  - Properties (25): `annotations`, `attachments`, `column`, `config`, `duration`, `error`, `errors`, `expectedStatus`, `file`, `fn`, `line`, `outputDir`, `parallelIndex`, `project`, `repeatEachIndex`, `retry`, `snapshotDir`, `snapshotSuffix`, `status`, `tags`, `testId`, `timeout`, `title`, `titlePath`, `workerIndex`
- **TestInfoError** — https://playwright.dev/docs/api/class-testinfoerror
  - Properties (5): `cause`, `errorContext`, `message`, `stack`, `value`
- **TestOptions** — https://playwright.dev/docs/api/class-testoptions
  - Properties (38): `acceptDownloads`, `actionTimeout`, `baseURL`, `browserName`, `bypassCSP`, `channel`, `clientCertificates`, `colorScheme`, `connectOptions`, `contextOptions`, `contrast`, `deviceScaleFactor`, `extraHTTPHeaders`, `forcedColors`, `geolocation`, `hasTouch`, `headless`, `httpCredentials`, `ignoreHTTPSErrors`, `isMobile`, `javaScriptEnabled`, `launchOptions`, `locale`, `navigationTimeout`, `offline`, `permissions`, `proxy`, `reducedMotion`, `screen`, `screenshot`, `serviceWorkers`, `storageState`, `testIdAttribute`, `timezoneId`, `trace`, `userAgent`, `video`, `viewport`
  - Deprecated (1): `reuseContext`
- **TestProject** — https://playwright.dev/docs/api/class-testproject
  - Properties (22): `default`, `dependencies`, `expect`, `fullyParallel`, `grep`, `grepInvert`, `ignoreSnapshots`, `metadata`, `name`, `outputDir`, `repeatEach`, `respectGitIgnore`, `retries`, `snapshotDir`, `snapshotPathTemplate`, `teardown`, `testDir`, `testIgnore`, `testMatch`, `timeout`, `use`, `workers`
- **TestStepInfo** — https://playwright.dev/docs/api/class-teststepinfo
  - Methods (3): `attach`, `skip()`, `skip(condition)`
  - Properties (2): `annotations`, `titlePath`
- **WorkerInfo** — https://playwright.dev/docs/api/class-workerinfo
  - Properties (4): `config`, `parallelIndex`, `project`, `workerIndex`

### Test Reporter

- **Reporter** — https://playwright.dev/docs/api/class-reporter
  - Methods (12): `onBegin`, `onEnd`, `onError`, `onExit`, `onStdErr`, `onStdOut`, `onStepBegin`, `onStepEnd`, `onTestBegin`, `onTestEnd`, `preprocess`, `printsToStdio`
- **Suite** — https://playwright.dev/docs/api/class-suite
  - Methods (4): `allTests`, `entries`, `project`, `titlePath`
  - Properties (6): `location`, `parent`, `suites`, `tests`, `title`, `type`
- **TestCase** — https://playwright.dev/docs/api/class-testcase
  - Methods (3): `ok`, `outcome`, `titlePath`
  - Properties (12): `annotations`, `expectedStatus`, `id`, `location`, `parent`, `repeatEachIndex`, `results`, `retries`, `tags`, `timeout`, `title`, `type`
- **TestError** — https://playwright.dev/docs/api/class-testerror
  - Properties (6): `cause`, `location`, `message`, `snippet`, `stack`, `value`
- **TestResult** — https://playwright.dev/docs/api/class-testresult
  - Properties (13): `annotations`, `attachments`, `duration`, `error`, `errors`, `parallelIndex`, `retry`, `startTime`, `status`, `stderr`, `stdout`, `steps`, `workerIndex`
- **TestRun** — https://playwright.dev/docs/api/class-testrun
  - Methods (6): `exclude`, `fail`, `fixme`, `mode`, `skip`, `skipSharding`
- **TestStep** — https://playwright.dev/docs/api/class-teststep
  - Methods (1): `titlePath`
  - Properties (12): `annotations`, `attachments`, `category`, `duration`, `error`, `location`, `params`, `parent`, `startTime`, `steps`, `subtitle`, `title`

### Experimental

- **Android** — https://playwright.dev/docs/api/class-android
  - Methods (4): `connect`, `devices`, `launchServer`, `setDefaultTimeout`
- **AndroidDevice** — https://playwright.dev/docs/api/class-androiddevice
  - Methods (25): `close`, `drag`, `fill`, `fling`, `info`, `installApk`, `launchBrowser`, `longTap`, `model`, `open`, `pinchClose`, `pinchOpen`, `press`, `push`, `screenshot`, `scroll`, `serial`, `setDefaultTimeout`, `shell`, `swipe`, `tap`, `wait`, `waitForEvent`, `webView`, `webViews`
  - Properties (1): `input`
  - Events (2): `on('close')`, `on('webview')`
- **AndroidInput** — https://playwright.dev/docs/api/class-androidinput
  - Methods (5): `drag`, `press`, `swipe`, `tap`, `type`
- **AndroidSocket** — https://playwright.dev/docs/api/class-androidsocket
  - Methods (2): `close`, `write`
  - Events (2): `on('close')`, `on('data')`
- **AndroidWebView** — https://playwright.dev/docs/api/class-androidwebview
  - Methods (3): `page`, `pid`, `pkg`
  - Events (1): `on('close')`
- **Electron** — https://playwright.dev/docs/api/class-electron
  - Methods (1): `launch`
- **ElectronApplication** — https://playwright.dev/docs/api/class-electronapplication
  - Methods (9): `browserWindow`, `close`, `context`, `evaluate`, `evaluateHandle`, `firstWindow`, `process`, `waitForEvent`, `windows`
  - Events (3): `on('close')`, `on('console')`, `on('window')`

---

## 6. Playwright MCP, playwright-cli and Test Agents

Sources read on 2026-12-10: 3 pages under `https://playwright.dev/docs/`, 32 pages under `https://playwright.dev/mcp/`, 23 pages under `https://playwright.dev/agent-cli/`, plus the GitHub READMEs of `microsoft/playwright-mcp` and `microsoft/playwright-cli` (`main` branch, raw). Everything below is taken from those pages. Items the pages do not state are marked UNVERIFIED.

---

### 6: Playwright MCP

Primary sources: https://playwright.dev/docs/getting-started-mcp , https://playwright.dev/mcp/introduction (and the rest of `/mcp/*`), https://github.com/microsoft/playwright-mcp (README).

#### What it is
- An MCP server (`@playwright/mcp`) that gives LLMs browser automation through **structured accessibility snapshots**; "no vision models required".
- The docs position it against `playwright-cli`: MCP = "specialized agentic loops, exploratory automation", higher token cost (tool schemas + snapshots in context), **headed by default**, set up by JSON config in the MCP client. CLI = coding agents with large codebases, lower token cost, **headless by default**.
- Intro page claims "70+ tools" and cross-browser support: Chrome, Firefox, WebKit, Edge.
- README Security section: "Playwright MCP is **not** a security boundary."

#### Requirements
- Node.js 20 or newer.
- An MCP client: VS Code, Cursor, Windsurf, Claude Code, Claude Desktop, "or similar" (README also names Goose, Grok, Junie).
- "The browser downloads automatically on first use." (mcp/installation)

#### Install (exactly as stated)
Standard config (works in most clients):
```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}
```
Per client (docs `/mcp/clients/*` and `docs/getting-started-mcp`):
- **VS Code**: one-click install buttons, or `code --add-mcp '{"name":"playwright","command":"npx","args":["@playwright/mcp@latest"]}'`, or manual via the VS Code MCP guide + standard config. Used with the GitHub Copilot agent in VS Code.
- **Cursor**: one-click button, or `Cursor Settings` → `MCP` → `Add new MCP Server`; Name `playwright`, Type `command`, Command `npx @playwright/mcp@latest`.
- **Claude Code**: `claude mcp add playwright npx @playwright/mcp@latest`
- **Claude Desktop**: standard config in `claude_desktop_config.json` (macOS `~/Library/Application Support/Claude/claude_desktop_config.json`, Windows `%APPDATA%\Claude\claude_desktop_config.json`).
- **Windsurf**: standard config per the Windsurf MCP docs.
- **Cline**: `cline_mcp_settings.json` with `"type": "stdio"`, `"command": "npx"`, `"timeout": 30`, `"args": ["-y", "@playwright/mcp@latest"]`, `"disabled": false`.
- **Codex**: `codex mcp add playwright npx "@playwright/mcp@latest"` or `~/.codex/config.toml` with `[mcp_servers.playwright]`, `command = "npx"`, `args = ["@playwright/mcp@latest"]`.
- **Copilot CLI**: `/mcp add`, or `~/.copilot/mcp-config.json` with `"type": "local"`, `"tools": ["*"]`.
- **Goose**: `Advanced settings` → `Extensions` → `Add custom extension`, type `STDIO`, command `npx @playwright/mcp`.
- **Kiro**: `.kiro/settings/mcp.json` with the standard config.
- **Gemini CLI**: standard config per the Gemini CLI MCP guide.
- **opencode**: `~/.config/opencode/opencode.json` with `"mcp": { "playwright": { "type": "local", "command": ["npx", "@playwright/mcp@latest"], "enabled": true } }`.
- README only (not on playwright.dev): Amp (`amp mcp add playwright -- npx @playwright/mcp@latest`), Antigravity, Factory (`droid mcp add playwright "npx @playwright/mcp@latest"`), Grok (`grok mcp add playwright -- npx @playwright/mcp@latest`), Junie (`.junie/mcp/mcp.json`), LM Studio, Qodo Gen, Warp.
- Bundled alternative (from the 1.62 release notes, not from the MCP pages): `npx playwright mcp`.
- README only: Docker image `mcr.microsoft.com/playwright/mcp` ("only supports headless chromium at the moment"): `"command": "docker", "args": ["run", "-i", "--rm", "--init", "--pull=always", "mcr.microsoft.com/playwright/mcp"]`. Programmatic use: `import { createConnection } from '@playwright/mcp'` with an SSE transport.

#### The interaction cycle
1. Navigate — `browser_navigate` opens a URL.
2. Snapshot — tools return the accessibility tree with element refs.
3. Interact — the LLM passes a ref as the `target` of a click/type/fill.
4. Re-snapshot — each action returns updated state.

#### Snapshot mode (default) vs vision mode
**Snapshot mode (default)**
- Every interacting tool returns a YAML-like accessibility tree, e.g. `- textbox "What needs to be done?" [ref=e5]`.
- Refs: `e` + number, optionally frame-prefixed (`e1`, `e15`, `f2e7`; `f1e12` = element inside the first iframe). Unique within one snapshot, valid until the page changes. The MCP snapshots page says refs are "assigned to every node the accessibility tree exposes, not just interactive ones".
- `target` accepts a ref **or** a Playwright selector/locator string (`getByRole('button', { name: 'Submit' })`, `#submit`, `text=Sign in`).
- Stale ref error text: `Ref <ref> not found in the current page snapshot. Try capturing new snapshot.`
- `browser_snapshot` parameters: `target`, `depth`, `boxes` (adds `[box=x,y,width,height]`, viewport-relative CSS pixels), `filename`.
- `browser_find` parameters: `text` (case-insensitive substring) or `regex` (case-sensitive; wrap in slashes for flags, e.g. `/error/i`) — exactly one. Returns matches with context under their path from the root; gaps shown as `...`. README adds `maxResults` and `filename`.
- Global switches: `--snapshot-mode=none` (stop attaching snapshots to responses; default `full`), `--snapshot-boxes`.
- Docs' comparison table: snapshots = low token cost, exact, deterministic, no vision model; screenshots = image tokens, approximate coordinates, need a vision model.

**Vision mode**
- Enabled by the `vision` capability: `"args": ["@playwright/mcp@latest", "--caps=vision"]` (or `PLAYWRIGHT_MCP_CAPS`, or `"capabilities": ["vision"]` in the config file).
- Adds coordinate tools: `browser_mouse_move_xy`, `browser_mouse_click_xy`, `browser_mouse_drag_xy`, `browser_mouse_down`, `browser_mouse_up`, `browser_mouse_wheel`. "Requires a vision-capable LLM."
- Workflow: `browser_take_screenshot` → model reads coordinates → `browser_mouse_click_xy { x, y }` → re-screenshot.
- Tip from the docs: `browser_snapshot { boxes: true }` / `--snapshot-boxes` gives coordinates without reading them off a screenshot.
- Recommended only for canvas/WebGL, maps, image editors, charts, custom widgets without ARIA. "For most web applications, the default snapshot-based approach is more reliable and token-efficient."

#### Capabilities (`--caps`)
- Values on playwright.dev: `network`, `storage`, `testing`, `vision`, `pdf`, `devtools`, `config`. `core` is always on and cannot be disabled.
- Enable via `--caps=vision,pdf,devtools`, env `PLAYWRIGHT_MCP_CAPS=vision,pdf,devtools`, or config file `"capabilities": [...]`.
- "Full automation" example in the docs: `--caps=network,storage,testing,vision,pdf,devtools`.
- Stated reason: fewer tools → smaller schema (lower token cost), fewer hallucinated tool calls, faster responses.
- README difference: the `--caps` option row lists only "vision, pdf, devtools" as possible values, while the README's own tool sections say "opt-in via `--caps=config|network|storage|devtools|vision|pdf|testing`".

#### Full tool list (grouped as playwright.dev groups them)

**Core (always enabled)**
| Tool | Purpose | Notable parameters |
|---|---|---|
| `browser_navigate` | Navigate to a URL (creates a tab if none) | `url`. Non-2xx surfaced as `- HTTP status: ...`. `file://` blocked unless `--allow-unrestricted-file-access` |
| `browser_navigate_back` | Go back in history | none. No forward/reload tool: re-navigate, or use `browser_run_code_unsafe` with `page.reload()` / `page.goForward()` |
| `browser_snapshot` | Capture accessibility snapshot | `target`, `depth`, `boxes`, `filename` |
| `browser_find` | Search the snapshot for text or a regexp | `text` / `regex` |
| `browser_click` | Click an element | `target`, `doubleClick`, `button` (`left`/`right`/`middle`), `modifiers` (`Alt`, `Control`, `ControlOrMeta`, `Meta`, `Shift`) |
| `browser_hover` | Hover | `target` |
| `browser_drag` | Drag and drop between two elements | `startTarget`, `endTarget` |
| `browser_drop` | Drop files or MIME-typed data from outside the page | `target`, `paths`, `data` (at least one of the last two) |
| `browser_type` | Type text into an editable element | `target`, `text`, `submit` (press Enter), `slowly` (char by char; default fills at once) |
| `browser_fill_form` | Fill multiple fields in one call | `fields[]` of `{ name, target, type: textbox|checkbox|radio|combobox|slider, value }` |
| `browser_select_option` | Select `<select>` option(s) | `target`, `values[]` |
| `browser_press_key` | Press a key on the page (not on an element) | `key` (e.g. `Enter`, `Control+a`) |
| `browser_take_screenshot` | PNG/JPEG/WebP screenshot | `target`, `type`, `filename`, `fullPage` (not with `target`), `scale` (`css` default / `device`). Image returned inline when `filename` omitted unless `--image-responses=omit` |
| `browser_tabs` | List/create/close/select tabs | `action` (`list`/`new`/`close`/`select`), `index`, `url` |
| `browser_handle_dialog` | Accept/dismiss alert/confirm/prompt/beforeunload | `accept`, `promptText`. While a dialog is open every other tool refuses and reports `### Modal state` |
| `browser_file_upload` | Handle a file chooser | `paths[]` (absolute; omit to cancel) |
| `browser_console_messages` | Console output | `level` (`error`/`warning`/`info` default/`debug`), `all`, `filename` |
| `browser_network_requests` | Numbered request list | `static`, `filter` (regexp), `filename` |
| `browser_network_request` | One request in full | `index` (1-based), `part` (`request-headers`/`request-body`/`response-headers`/`response-body`), `filename` |
| `browser_evaluate` | Evaluate JS in the page or on an element | `function`, `target`, `filename` |
| `browser_run_code_unsafe` | Run a Playwright snippet `async (page) => {...}` in the server process | `code`, `filename`. Docs warning: "executes arbitrary JavaScript in the Playwright server process and is RCE-equivalent" |
| `browser_wait_for` | Wait for text / text gone / time | `time` (seconds, capped at 30), `text`, `textGone` |
| `browser_close` | Close the page | Fails with `--shared-browser-context` |
| `browser_resize` | Resize the browser window | `width`, `height` |

**Network (`--caps=network`)**
- `browser_route` — mock requests matching a URL pattern. `pattern`, `status` (default 200), `body`, `contentType`, `headers[]` (`"Name: Value"`), `removeHeaders`. With `status`/`body` the request is fulfilled; otherwise it continues with header changes.
- `browser_route_list` — list active mocked routes.
- `browser_unroute` — remove routes (`pattern` optional; omit = all).
- `browser_network_state_set` — `state`: `online` | `offline`.

**Storage (`--caps=storage`)**
- `browser_cookie_list` (`domain`, `path`), `browser_cookie_get` (`name`), `browser_cookie_set` (`name`, `value`, `domain`, `path`, `expires`, `httpOnly`, `secure`, `sameSite`), `browser_cookie_delete`, `browser_cookie_clear`.
- `browser_localstorage_list` / `_get` / `_set` / `_delete` / `_clear`.
- `browser_sessionstorage_list` / `_get` / `_set` / `_delete` / `_clear`.
- `browser_storage_state` — save cookies + local storage to a file (`filename`, default `storage-state-{timestamp}.json`).
- `browser_set_storage_state` — restore saved state (`filename`); clears existing cookies and local storage first.

**Testing (`--caps=testing`)**
- `browser_verify_element_visible` (`role`, `accessibleName`), `browser_verify_text_visible` (`text`), `browser_verify_list_visible` (`target`, `element`, `items[]`), `browser_verify_value` (`type`, `target`, `element`, `value`).
- `browser_generate_locator` (`target`) — returns e.g. `getByRole('button', { name: 'Submit' })`.
- Every verify tool returns `Done` or an error and records the matching `expect(...)` line in the generated code. Every tool response includes generated Playwright code in the `--codegen` language (`typescript` default; `python`, `java`, `csharp`, `none`).

**Developer tools (`--caps=devtools`)**
- `browser_start_tracing` / `browser_stop_tracing` — traces written live to `traces/` in the output dir; view with `npx playwright show-trace <file>.trace`.
- `browser_start_video` (`filename`, `size`) / `browser_stop_video`.
- `browser_video_chapter` (`title`, `description`, `duration`) — full-screen chapter card.
- `browser_video_show_actions` (`duration` default 500, `position` default `top-right`, `cursor` `pointer`|`none`) / `browser_video_hide_actions`.
- `browser_start_recording` / `browser_stop_recording` — record the **user's** manual actions as Playwright code.
- `browser_highlight` (`target`, `style`) / `browser_hide_highlight`.
- `browser_annotate` — opens the Playwright Dashboard in annotation mode and waits for the user to draw annotations.
- `browser_resume` (`step`, `location` `<file>:<line>`) — resume a paused script (e.g. after `page.pause()`).
- `--save-session` saves a session log automatically.

**PDF (`--caps=pdf`)**: `browser_pdf_save` (`filename`). "PDF generation is Chromium-only."

**Vision (`--caps=vision`)**: `browser_mouse_move_xy` (`x`,`y`), `browser_mouse_click_xy` (`x`,`y`,`button`,`clickCount`,`delay`), `browser_mouse_drag_xy` (`startX`,`startY`,`endX`,`endY`), `browser_mouse_down` / `browser_mouse_up` (`button`), `browser_mouse_wheel` (`deltaX`,`deltaY`).

**Config (`--caps=config`)**: `browser_get_config` — final resolved config.

**WebMCP tools**: tools a page registers through the experimental WebMCP API are offered as `webmcp_<tool>`; names/descriptions/schemas/results come from the page and must be treated as untrusted input. README: on by default, opt out with `--no-webmcp` (`PLAYWRIGHT_MCP_WEBMCP=false`, config `webmcp: false`).

**README-only tool details (not on playwright.dev tool pages)**
- Extra core tool `browser_emulate_media` (`colorScheme`, `reducedMotion`, `forcedColors`, `contrast`, `media`).
- Most element tools also take an optional `element` (human-readable description used to obtain permission).
- `browser_tabs` has `isolatedContext` (named isolated context for a new tab).
- `browser_route` also has `resourceType`, `abort`, `bodyFile`, `allowOrigin`, `upstream`.
- `browser_evaluate` has `format` (`json`/`string`/`default`); `browser_take_screenshot` has `omitBackground`; `browser_network_requests` has `all`; `browser_cookie_delete` has `domain`/`path`.
- `browser_start_video`: `.webm` = VP9, `.mp4` = AV1 (Chromium only); default name is `video-{timestamp}.mp4` in Chromium and `.webm` elsewhere; extra `fps` (default 25) and `cursor`. `browser_video_show_actions` has `style`.
- `browser_close` is described as "Close the browser and all open tabs" (docs: "Close the page").
- `browser_wait_for`: README says with both `text` and `textGone` it "waits for the first one to happen" and `time` then acts as their timeout; the docs page says "the time elapses first, then `textGone`, then `text`". The two sources disagree.
- README lists a "Browser installation" tool group that is empty.

#### Configuration
Precedence (lowest → highest): config file, environment variables, command-line arguments.

**CLI flags + env vars listed on https://playwright.dev/mcp/configuration/options**

Browser
| Option | Description | Env |
|---|---|---|
| `--browser <browser>` | `chrome` (default), `firefox`, `webkit`, `msedge` | `PLAYWRIGHT_MCP_BROWSER` |
| `--headless` | Run headless (headed by default) | `PLAYWRIGHT_MCP_HEADLESS` |
| `--executable-path <path>` | Browser executable | `PLAYWRIGHT_MCP_EXECUTABLE_PATH` |
| `--device <device>` | e.g. `"iPhone 15"` | `PLAYWRIGHT_MCP_DEVICE` |
| `--mobile` | Generic mobile device (Pixel 10 on Chromium, iPhone 17 on WebKit) | `PLAYWRIGHT_MCP_MOBILE` |
| `--viewport-size <size>` | e.g. `"1280x720"` | `PLAYWRIGHT_MCP_VIEWPORT_SIZE` |
| `--user-agent <ua>` | Custom UA | `PLAYWRIGHT_MCP_USER_AGENT` |
| `--ignore-https-errors` | | `PLAYWRIGHT_MCP_IGNORE_HTTPS_ERRORS` |
| `--proxy-server <url>` | e.g. `http://myproxy:3128` | `PLAYWRIGHT_MCP_PROXY_SERVER` |
| `--proxy-bypass <hosts>` | Comma-separated | `PLAYWRIGHT_MCP_PROXY_BYPASS` |
| `--grant-permissions <perms>` | e.g. `geolocation` | `PLAYWRIGHT_MCP_GRANT_PERMISSIONS` |
| `--block-service-workers` | | `PLAYWRIGHT_MCP_BLOCK_SERVICE_WORKERS` |
| `--sandbox` / `--no-sandbox` | Browser sandbox | `PLAYWRIGHT_MCP_SANDBOX` |
| `--init-page <path...>` | TypeScript files evaluated on the Playwright page object (`export default async ({ page }) => {...}`) | `PLAYWRIGHT_MCP_INIT_PAGE` |
| `--init-script <path...>` | JS files added as page init scripts | `PLAYWRIGHT_MCP_INIT_SCRIPT` |

Profile and session
| Option | Description | Env |
|---|---|---|
| `--isolated` | Profile in memory, not saved to disk | `PLAYWRIGHT_MCP_ISOLATED` |
| `--user-data-dir <path>` | Custom profile directory | `PLAYWRIGHT_MCP_USER_DATA_DIR` |
| `--storage-state <path>` | Initial storage state for isolated sessions | `PLAYWRIGHT_MCP_STORAGE_STATE` |
| `--extension` | Connect through the Playwright browser extension | `PLAYWRIGHT_MCP_EXTENSION` |
| `--profile-dir-name <name>` | Profile to attach to with `--extension`, e.g. `"Profile 1"` | `PLAYWRIGHT_MCP_PROFILE_DIR_NAME` |
| `--cdp-endpoint <endpoint>` | CDP endpoint or channel name | `PLAYWRIGHT_MCP_CDP_ENDPOINT` |
| `--cdp-header <headers...>` | Headers for the CDP connect | `PLAYWRIGHT_MCP_CDP_HEADERS` |
| `--cdp-timeout <ms>` | Default 30000 | `PLAYWRIGHT_MCP_CDP_TIMEOUT` |
| `--endpoint <endpoint>` | Bound browser endpoint to connect to | — |
| `--save-session` | Save the MCP session into the output directory | — |

Server
| Option | Description | Env |
|---|---|---|
| `--port <port>` | HTTP transport port (e.g. `npx @playwright/mcp@latest --port 8931`, client `"url": "http://localhost:8931/mcp"`) | `PLAYWRIGHT_MCP_PORT` |
| `--host <host>` | Default localhost; `0.0.0.0` for all interfaces | `PLAYWRIGHT_MCP_HOST` |
| `--allowed-hosts <hosts...>` | Hosts the server may serve from; `*` disables the check | `PLAYWRIGHT_MCP_ALLOWED_HOSTS` |
| `--shared-browser-context` | One browser context across HTTP clients | — |
| `--config <path>` | Config file path | `PLAYWRIGHT_MCP_CONFIG` |

Tools and output
| Option | Description | Env |
|---|---|---|
| `--caps <caps>` | Comma-separated capabilities | `PLAYWRIGHT_MCP_CAPS` |
| `--console-level <level>` | `error`, `warning`, `info`, `debug` | `PLAYWRIGHT_MCP_CONSOLE_LEVEL` |
| `--codegen <lang>` | `typescript`, `python`, `java`, `csharp`, `none` | `PLAYWRIGHT_MCP_CODEGEN` |
| `--test-id-attribute <attr>` | Default `data-testid` | `PLAYWRIGHT_MCP_TEST_ID_ATTRIBUTE` |
| `--snapshot-mode <mode>` | `full` (default) or `none` | — |
| `--snapshot-boxes` | Include `[box=x,y,width,height]` | — |
| `--image-responses <mode>` | `allow` (default) or `omit` | `PLAYWRIGHT_MCP_IMAGE_RESPONSES` |
| `--output-dir <path>` | Directory for automatically named output files | `PLAYWRIGHT_MCP_OUTPUT_DIR` |
| `--output-max-size <bytes>` | Eviction threshold for old output files | `PLAYWRIGHT_MCP_OUTPUT_MAX_SIZE` |
| `--secrets <path>` | dotenv secrets file; matching text in responses is redacted, placeholders are substituted when typing; generated code shows `SECRET_<name>`. "A convenience, not a security boundary." | `PLAYWRIGHT_MCP_SECRETS_FILE` |

Timeouts
| Option | Default | Env |
|---|---|---|
| `--timeout-action <ms>` | 5000 | `PLAYWRIGHT_MCP_TIMEOUT_ACTION` |
| `--timeout-navigation <ms>` | 60000 | `PLAYWRIGHT_MCP_TIMEOUT_NAVIGATION` |
| `--timeout-settle <ms>` | 500 (wait after each action for triggered work to settle) | `PLAYWRIGHT_MCP_TIMEOUT_SETTLE` |

Access control
| Option | Description | Env |
|---|---|---|
| `--allowed-origins <origins>` | Semicolon-separated origins the browser may request | `PLAYWRIGHT_MCP_ALLOWED_ORIGINS` |
| `--blocked-origins <origins>` | Semicolon-separated; evaluated first | `PLAYWRIGHT_MCP_BLOCKED_ORIGINS` |
| `--allow-unrestricted-file-access` | Files outside workspace roots and `file://` navigation | `PLAYWRIGHT_MCP_ALLOW_UNRESTRICTED_FILE_ACCESS` |

Docs note: origin lists and the file-access guardrail "are convenience defenses ... not a security boundary — they do not affect redirects".

**Stated on `docs/getting-started-mcp` but not in the options table**
- `--idle-timeout=<ms>`: a **headless** browser launched by the server is closed after one hour without tool calls; headed browsers and browsers attached via `--cdp-endpoint`/`--extension` are never closed automatically; `0` disables. The next tool call relaunches the browser. With `--isolated`, in-memory cookies/storage are lost on an idle close.
- `PLAYWRIGHT_MCP_PING_TIMEOUT_MS`: HTTP sessions use a five-second heartbeat; set a longer value or `0` to disable.

**README-only flags (not on playwright.dev options page)**
`--bind [name]` (`PLAYWRIGHT_MCP_BIND`), `--close-tabs-on-disconnect`, `--file-paths <relative|absolute>`, `--idle-timeout` (`PLAYWRIGHT_MCP_IDLE_TIMEOUT`), `--ignore-roots`, `--background`, `--no-tab-group`, `--session-name`, `--resume-session`, `--session-color`, `--no-webmcp`, `--redact-url-params <names>`; `--image-responses` also accepts `only`; `--cdp-endpoint` also accepts `remote-debugging://chrome` and `extension://chrome/Default`; `--mobile` "cannot be combined with --device"; `--port` is described as "port to listen on for SSE transport".

**Config file** — `npx @playwright/mcp@latest --config path/to/config.json`. Schema as printed on playwright.dev ("The authoritative schema lives in `config.d.ts`"):
```ts
{
  browser?: {
    browserName?: 'chromium' | 'firefox' | 'webkit';
    isolated?: boolean;
    userDataDir?: string;
    launchOptions?: playwright.LaunchOptions;
    contextOptions?: playwright.BrowserContextOptions;
    cdpEndpoint?: string;
    cdpHeaders?: Record<string, string>;
    cdpTimeout?: number;
    remoteEndpoint?: string | playwright.ConnectOptions & { endpoint: string };
    initPage?: string[];
    initScript?: string[];
  };
  extension?: boolean;
  server?: { port?: number; host?: string; allowedHosts?: string[] };
  capabilities?: ('network' | 'storage' | 'testing' | 'vision' | 'pdf' | 'devtools' | 'config')[];
  saveSession?: boolean;
  sharedBrowserContext?: boolean;
  secrets?: Record<string, string>;
  outputDir?: string;
  outputMaxSize?: number;
  console?: { level?: 'error' | 'warning' | 'info' | 'debug' };
  network?: { allowedOrigins?: string[]; blockedOrigins?: string[] };
  testIdAttribute?: string;
  timeouts?: { action?: number; navigation?: number; expect?: number; settle?: number };  // 5000 / 60000 / 5000 / 500
  imageResponses?: 'allow' | 'omit';
  snapshot?: { mode?: 'full' | 'none'; boxes?: boolean };
  allowUnrestrictedFileAccess?: boolean;
  codegen?: 'typescript' | 'python' | 'java' | 'csharp' | 'none';
}
```
README schema additionally has: `browser.bind`, `tabGroup`, `sessionName`, `resumeSession`, `sessionColor`, `background`, `closeTabsOnDisconnect`, `webmcp`, `redactUrlParams`, `timeouts.idle`, `imageResponses: 'only'`, `filePaths`, `ignoreRoots`.

#### User profile modes
- **Persistent (default)**: login state, cookies and local storage persist. Profile dir name includes browser channel and a hash of the client's workspace directory, so projects get separate profiles. Override with `--user-data-dir`. A profile can be used by one browser at a time — "If it is already locked, the server fails to start."
  - Path, per https://playwright.dev/mcp/configuration/user-profile : macOS `~/Library/Caches/ms-playwright-mcp/mcp-{channel}-{workspace-hash}`, Linux `~/.cache/ms-playwright-mcp/...`, Windows `%LOCALAPPDATA%\ms-playwright-mcp\...`.
  - Path, per `docs/getting-started-mcp` and the GitHub README: `ms-playwright/mcp-{channel}-{workspace-hash}` in the platform cache directory. **The sources disagree on the directory name (`ms-playwright-mcp` vs `ms-playwright`).**
- **Isolated**: `--isolated`; fresh each session, nothing written to disk; cannot be combined with `--user-data-dir`; seed with `--storage-state=./auth-state.json`.
- **Browser extension**: `--extension`; connects to existing tabs of Chrome/Edge with the Playwright Extension installed, reusing logged-in sessions, cookies and installed extensions. Attaches to the last used profile that has the extension; pick one with `--profile-dir-name="Profile 1"`. Suggested for SSO/2FA, pages depending on extensions, already-open tabs.
- State files: `browser_storage_state { filename }` / `browser_set_storage_state { filename }` (storage capability), or `--storage-state` at startup.

#### Connecting to existing browsers (https://playwright.dev/mcp/configuration/browser-extension)
- By channel name: `--cdp-endpoint=chrome` after enabling "Allow remote debugging for this browser instance" at `chrome://inspect/#remote-debugging`. Channels: `chrome`, `chrome-beta`, `chrome-dev`, `chrome-canary`, `msedge`, `msedge-beta`, `msedge-dev`, `msedge-canary`.
- By CDP endpoint: `--cdp-endpoint=http://localhost:9222` (config `browser.cdpEndpoint`); works with Chrome/Chromium started with `--remote-debugging-port`, Edge, Electron apps, cloud browser services.
- Playwright server: `--endpoint=ws://localhost:3000/` (config `browser.remoteEndpoint`).
- Extension: `--extension` (see above).

#### Differences between playwright.dev MCP pages and the GitHub README (summary)
1. `--caps` values: docs list 7 capabilities; README option row lists only `vision, pdf, devtools`.
2. README documents ~12 flags the docs options page omits (see "README-only flags").
3. README lists `browser_emulate_media` and many extra parameters the docs tool pages omit.
4. Video defaults differ: docs say WebM (`video-{timestamp}.webm`); README says MP4/AV1 by default in Chromium.
5. `browser_wait_for` combination semantics differ.
6. Persistent profile directory name differs (`ms-playwright-mcp` vs `ms-playwright`).
7. `--image-responses`: docs `allow`/`omit`; README adds `only`.
8. README has Docker and programmatic-usage sections that playwright.dev does not.

---

### 6: Playwright CLI for agents (playwright-cli)

Primary sources: https://playwright.dev/docs/getting-started-cli (titled "Coding agents"), https://playwright.dev/agent-cli/* , https://github.com/microsoft/playwright-cli (README).

#### What it is
- "A command-line interface for browser automation designed for coding agents" — token-efficient commands plus installable skills. Daemon architecture: a persistent browser process, no startup cost per command.
- Every command prints page status and a link to a snapshot file (`.playwright-cli/page-<timestamp>.yml`), plus `### Ran Playwright code` with the equivalent Playwright code.
- Unlike MCP, "the CLI has no capability gating" — every command is always available.

#### Install
- Requirements: Node.js 20 or newer; a coding agent (Claude Code, GitHub Copilot, or similar).
- Global: `npm install -g @playwright/cli@latest` then `playwright-cli --help`.
- Local dependency: `npm install -D @playwright/cli@latest` then `npx playwright cli --help` (docs/getting-started-cli).
- Via an existing Playwright dependency (needs Playwright 1.59 or newer): `npx --no-install playwright --version` to check, then `npx playwright cli --help`. "Everywhere these docs write `playwright-cli <command>`, `npx playwright cli <command>` works the same way."
- `playwright-cli install` — initializes the workspace: creates `.playwright`, adds it to `.gitignore`, downloads the configured browser if missing.
- `playwright-cli install-browser [browser]` with `--with-deps`, `--dry-run`, `--list`, `--force`, `--only-shell`, `--no-shell`. A browser is also downloaded automatically on first use.

#### Skills
- `playwright-cli install --skills` (same as `--skills=claude`) → `.claude/skills/playwright-cli`.
- `playwright-cli install --skills=agents` → `.agents/skills/playwright-cli`.
- `-g` / `--global` → `~/.claude/skills` or `~/.agents/skills`; requires `--skills` and skips workspace initialization.
- `SKILL.md` covers the command surface (core interactions, snapshots and refs, sessions, raw output, `open`/`attach` parameters) and links to reference guides: running and debugging Playwright tests; request mocking; running Playwright code; browser session management; storage state; test generation (plan, generate, heal); tracing; video recording; inspecting element attributes. README adds "Attaching screenshots and videos to pull requests" (`gh --attach`).
- Supported agents per the skills page: Claude Code, GitHub Copilot, Cursor, any agent supporting locally installed skills.
- Skills-less operation: tell the agent to "Check playwright-cli --help for available commands."

#### Sessions and dashboard
- Default profile is **in memory**: cookies/storage persist between commands in a session, lost when the browser closes. `--persistent` saves to disk (equivalent to MCP's default). `--profile=<path>` for a custom directory. Config `"browser": { "isolated": true }` = explicit in-memory.
- Persistent profile dir: `ud-<session>-<browser>` under macOS `~/Library/Caches/ms-playwright/daemon/<workspace-hash>/`, Linux `$XDG_CACHE_HOME/ms-playwright/daemon/<workspace-hash>/`, Windows `%LOCALAPPDATA%\ms-playwright\daemon\<workspace-hash>\`.
- Named sessions: `-s=<name>` / `--session=<name>`; env `PLAYWRIGHT_CLI_SESSION=todo-app claude .`. Each session has its own browser, cookies, storage, tabs, history, console log.
- Management: `list`, `list --all` (all workspaces + attachable browsers/profiles), `-s=name close`, `-s=name detach`, `close-all`, `kill-all`, `-s=name delete-data`.
- `open` closes any browser already running under the same session name, then starts a fresh one.
- Idle shutdown: a headless session shuts down after an hour without commands; headed and attached browsers never auto-close; change with `open --idle-timeout=<ms>` or `timeouts.idle` in config; `0` disables.
- Dashboard: `playwright-cli show` (session grid with live screencast; session detail with remote mouse/keyboard, Escape to release). Options: `-s=name show`, `show --port=0`, `show --port=8080 --host=0.0.0.0`, `show --kill`, `show --annotate` (user draws boxes and comments; command blocks and returns annotated screenshot, snapshot of the region and notes).

#### Commands (grouped as `playwright-cli --help` / the Command Reference groups them)
- **Core**: `open [url]`, `attach [name]`, `close`, `detach`, `goto <url>`, `type <text>`, `click <target> [button]`, `dblclick <target> [button]`, `fill <target> <text>`, `drag <start> <end>`, `drop <target>`, `hover <target>`, `select <target> <val>`, `upload <files...>`, `check <target>`, `uncheck <target>`, `snapshot [target]`, `find [text]`, `eval <func> [target]`, `dialog-accept [prompt]`, `dialog-dismiss`, `resize <w> <h>`, `delete-data`.
  - `click --modifiers=Shift` (repeatable; `Alt`, `Control`, `ControlOrMeta`, `Meta`, `Shift`); `fill ... --submit`, `type ... --submit`.
  - `drop <target> --path=<abs file>` (repeatable) / `--data="mime/type=value"` (repeatable).
  - `eval` takes a function (`() => ...` or `el => ...` with a target); `--filename` writes the result to a file.
- **Navigation**: `go-back`, `go-forward`, `reload`.
- **Keyboard**: `press <key>`, `keydown <key>`, `keyup <key>` (hold a modifier across several commands).
- **Mouse**: `mousemove <x> <y>`, `mousedown [button]`, `mouseup [button]`, `mousewheel <dx> <dy>`.
- **Save as**: `screenshot [target]` (`--filename`, `--type=<png|jpeg|webp>`, `--full-page`, `--hires`), `pdf` (`--filename`).
- **Tabs**: `tab-list`, `tab-new [url]`, `tab-close [index]`, `tab-select <index>`.
- **Storage**: `state-save [file]`, `state-load <file>`; `cookie-list [--domain] [--path]`, `cookie-get <name>`, `cookie-set <name> <val>` (`--domain`, `--path`, `--expires`, `--httpOnly`, `--secure`, `--sameSite`), `cookie-delete <name>`, `cookie-clear`; `localstorage-list|get|set|delete|clear`; `sessionstorage-list|get|set|delete|clear`. No IndexedDB commands — use `run-code`.
- **Network**: `requests` (`--static`, `--filter=<regexp>`, `--clear`), `request <index>`, `request-headers <index>`, `request-body <index>`, `response-headers <index>`, `response-body <index>` (all accept `--filename`), `route <pattern>` (`--status`, `--body`, `--content-type`, `--header="<name>: <value>"`, `--remove-header=<names>`), `route-list`, `unroute [pattern]`, `network-state-set <online|offline>`.
- **DevTools**: `console [min-level]` (`--clear`), `run-code [code]` (`--filename=script.js`; a single function expression receiving `page`; no `import`/`require`), `recording-start`, `recording-stop`, `tracing-start`, `tracing-stop`, `video-start [file]` (`--size=800x600`), `video-stop`, `video-chapter <title>` (`--description`, `--duration`), `video-show-actions` (`--duration`, `--position`, `--cursor`), `video-hide-actions`, `show`, `pause-at <location>`, `resume`, `step-over`, `generate-locator <target>`, `highlight [target]` (`--style`, `--hide`).
- **Install**: `install`, `install-browser [browser]`.
- **Browser sessions**: `-s=<name> <cmd>`, `list`, `close-all`, `kill-all`.
- **Global options**: `--help [command]`, `--json`, `--raw`, `--version`, `-s`/`--session`.
- **WebMCP** (docs/getting-started-cli and README): `webmcp-list`, `webmcp-call <name> [--params]`; README adds `--frame=<frame>`.
- **Config** (agent-cli/configuration only): `config-print` prints the resolved config.
- **README-only commands/options**: Emulation group — `set-color-scheme`, `clear-color-scheme`, `set-reduced-motion`, `clear-reduced-motion`, `set-forced-colors`, `clear-forced-colors`, `set-contrast`, `clear-contrast`, `set-media`, `clear-media`; `find --max-results=N` / `--filename`; `eval --format=json|string|default`; `screenshot --omit-background`; `tab-new --isolated-context=<name>`; `cookie-delete --domain/--path`; `route --abort[=code]`, `--body-file`, `--resource-type`, `--allow-origin`, `--upstream` (`--abort`, `--body`, `--body-file`, `--upstream` mutually exclusive); `console --all`, `requests --all`; `video-start --cursor --fps=60`; `video-show-actions --highlight-style/--point-style/--title-style`; `detach --close-tabs`; `attach --session-color`, `--no-tab-group`, `--profile-dir-name`, `--idle-timeout`.

#### Snapshots (CLI)
- Automatic after each command; file under `.playwright-cli/`.
- On demand: `snapshot`, `snapshot --filename=after.yaml`, `snapshot "#main"`, `snapshot e34`, `snapshot --depth=4`, `snapshot --boxes` (all combinable).
- `find "text"` (case-insensitive substring) / `find --regex "/sign (in|up)/i"` — returns matches with three lines of context, like `grep -C`. Text or `--regex`, not both.
- Targets: refs (recommended), CSS selectors (`"#main > button.submit"`), Playwright locators (`"getByRole('button', { name: 'Submit' })"`), and per docs/getting-started-cli also `"role=button[name=Submit]"` and `"#footer >> role=button[name=Submit]"`.
- The agent-cli snapshots page says "Only interactive elements get refs" (the MCP snapshots page says every node gets one).
- `--raw` — docs: strips page status, generated code and snapshot sections, leaving only the result value. `--json` wraps the reply as JSON.
- README only: whole-page snapshots carry revision names (`### Snapshot r1`) and replies include a `Snapshot changes since r1` diff section; `snapshot` "default - return the snapshot inline", `--filename="<auto>"` for a timestamped file; README says `--raw` keeps "the result value, errors, and the page snapshot".

#### Vision mode (CLI)
- No flag needed: use `mousemove`, `mousedown`, `mouseup`, `mousewheel` with `screenshot` as the reference; `snapshot --boxes` gives element boxes in the same viewport-relative CSS-pixel space.
- `screenshot --hires` captures device pixels, so its coordinates do not match what the mouse commands expect.

#### Configuration (CLI)
- Headless by default; `open --headed` to see the browser. `--browser=chrome|firefox|webkit|msedge` (chrome default). `--mobile` (Pixel 10 / iPhone 17), `--device="iPhone 15"`.
- Config merge order (each overrides the previous): `~/.playwright/cli.config.json` → workspace `.playwright/cli.config.json` (auto-loaded; replaced by explicit `--config`) → `PLAYWRIGHT_MCP_*` environment variables → command-line options.
- Config schema is the MCP schema (same keys: `browser.*`, `extension`, `server`, `capabilities` — "the CLI enables all of them", `saveSession`, `sharedBrowserContext`, `outputDir`, `outputMaxSize`, `console.level`, `network.allowedOrigins/blockedOrigins`, `secrets`, `testIdAttribute`, `timeouts`, `imageResponses`, `snapshot`, `allowUnrestrictedFileAccess`, `codegen`).
- Env vars: `PLAYWRIGHT_CLI_SESSION` plus the `PLAYWRIGHT_MCP_*` set (full table at https://playwright.dev/agent-cli/configuration, including `PLAYWRIGHT_MCP_REMOTE_HEADERS`).
- README only: INI config files (`browser.launchOptions.headless=true`), `PLAYWRIGHT_MCP_EXTENSION_TOKEN`, `PW_LANG_NAME` influencing codegen language.
- `open` / `attach` parameters: `open --headed | --browser | --mobile | --device | --persistent | --profile=<path> | --config=file.json`; `attach [name] | --extension[=<channel>] | --cdp=<channel> | --cdp=<url> | --endpoint=<url> | --config=file.json`.

#### Attach / detach
- Exactly one target: positional bound name, `--cdp`, `--endpoint`, or `--extension`.
- `attach --cdp=chrome` (channel names as for MCP; requires remote debugging enabled at `chrome://inspect/#remote-debugging`), `attach --cdp=http://localhost:9222`, `attach --cdp="$BROWSER_CDP_URL"` (provider `ws://`/`wss://` URL — treat as a secret), `attach --endpoint=ws://localhost:3000`, `attach --extension[=chrome-canary|msedge|...]`, `attach tw-a3f19c` (bound name).
- Without `--session`, the session is named after the target (`--cdp=msedge` → `msedge`).
- `detach` ends the session and leaves the external browser running; use `close` only for browsers the CLI launched.

#### Test debugging with the CLI
- `PLAYWRIGHT_HTML_OPEN=never npx playwright test tests/checkout.spec.ts --debug=cli` (run in the background). The test pauses at the start and prints `Run "playwright-cli attach tw-a3f19c" to attach to this test`.
- Then `playwright-cli attach tw-<id>`; explore with `snapshot`, `find`, `console error`, `requests --filter`, `eval`, `screenshot`.
- Execution control: `resume`, `step-over`, `pause-at <file>:<line>`.
- The generated code printed by each action is what gets pasted back into the test.

#### Codegen, tracing, video (CLI)
- Generated code prefers role-based locators; `codegen` config switches language or `none`.
- `recording-start` / `recording-stop` record the user's manual actions (run against a headed session).
- `generate-locator e5` → `getByRole('button', { name: 'Add to cart' })`.
- Tracing writes live to `.playwright-cli/traces/` (`trace-{timestamp}.trace`, `.network`, `resources/`); view with `npx playwright show-trace <file>`.
- Video: WebM; without `--size` "the recording is scaled to fit 800x800"; scripted videos via `run-code` using `page.screencast.start/stop`, `showChapter`, `showOverlay`, `showActions`/`hideActions`, `hideOverlays`/`showOverlays`.
- Plan → generate → heal loop is documented in the installed skill (Plan: explore and write a spec; Generate: replay the spec collecting generated code; Heal: run failing test with `--debug=cli`, attach and repair).

---

### 6: Playwright Test Agents

Source: https://playwright.dev/docs/test-agents (as fetched 2026-12-10).

- Three agents ship with Playwright: **planner**, **generator**, **healer**. They "can be used independently, sequentially, or as the chained calls in the agentic loop".
  - planner — "explores the app and produces a Markdown test plan".
  - generator — "transforms the Markdown plan into the Playwright Test files".
  - healer — "executes the test suite and automatically repairs failing tests".
- **Init command**: `npx playwright init-agents --loop=<client>`. `--loop` values shown on the page: `vscode`, `claude`, `codex`, `opencode` (tabs: VS Code, Claude Code, Codex, OpenCode). (The 1.56 release notes listed only `vscode`, `claude`, `opencode`.)
- Definitions "should be regenerated whenever Playwright is updated to pick up new tools and instructions."
- **Requirement stated**: "VS Code v1.105 (released October 9, 2025) is needed for the agentic experience to function properly in VS Code." No other requirements are stated on the page.
- **Planner** — Input: a clear request (e.g. "Generate a plan for guest checkout."), a **seed test**, optionally a PRD. The planner runs the seed test to execute global setup, project dependencies, fixtures and hooks, and uses it as the example for generated tests. Output: Markdown plan saved as `specs/basic-operations.md`.
  - Seed example: `import { test, expect } from './fixtures'; test('seed', async ({ page }) => { /* uses custom fixtures */ });`
  - Plan format in the example: `# <App> - <Area> Test Plan`, `## Application Overview`, `## Test Scenarios`, `### 1. <Group>`, `**Seed:** \`tests/seed.spec.ts\``, `#### 1.1 <Scenario>`, `**Steps:**`, `**Expected Results:**`.
- **Generator** — Input: Markdown plan from `specs/`. "It verifies selectors and assertions live as it performs the scenarios." Output: a test suite under `tests/`; "Generated tests may include initial errors that can be healed automatically by the healer agent". Generated files start with `// spec: specs/basic-operations.md` and `// seed: tests/seed.spec.ts`, and carry the plan steps as comments.
- **Healer** — Input: failing test name. It replays the failing steps, inspects the current UI for equivalent elements/flows, suggests a patch (locator update, wait adjustment, data fix), and re-runs "until it passes or until guardrails stop the loop". Output: "A passing test, or a skipped test if the healer believes that functionality is broken."
- **Artifacts and conventions** (tree as printed):
  ```
  repo/
    .github/                    # agent definitions
    specs/                      # human-readable test plans
      basic-operations.md
    tests/                      # generated Playwright tests
      seed.spec.ts              # seed test for environment
      tests/create/add-valid-todo.spec.ts
    playwright.config.ts
  ```
- Agent definitions "are collections of instructions and MCP tools. They are provided by Playwright".
- Specs in `specs/`: structured plans with steps, expected outcomes and data; can start from scratch or extend a seed test. Tests in `tests/`: "aligned one-to-one with specs wherever feasible". Seed tests `seed.spec.ts`: "provide a ready-to-use `page` context to bootstrap execution".
- UNVERIFIED (not stated on the page): the exact per-client output locations other than `.github/` in the tree (e.g. where Claude Code, Codex or OpenCode definitions are written); the names of the MCP tools the agents use; any model/LLM requirements; any explicit limitations list. The page's prompt examples are screenshots and were not readable as text.

---

### 6: Per-page sections

#### Playwright Test Agents
URL: https://playwright.dev/docs/test-agents
- Three agents: planner, generator, healer; usable independently, sequentially or chained.
- `npx playwright init-agents --loop=vscode|claude|codex|opencode`; regenerate after every Playwright update.
- VS Code v1.105 needed for the VS Code agentic experience.
- Planner: request + seed test (+ optional PRD) → `specs/*.md`.
- Generator: `specs/*.md` → `tests/*.spec.ts` with `// spec:` and `// seed:` header comments; verifies selectors/assertions live.
- Healer: failing test name → passing test, or a **skipped** test if it believes the functionality is broken.
- Conventions: `.github/` (agent definitions), `specs/`, `tests/`, `tests/seed.spec.ts`.
- Docs inconsistency: the "Example for Claude Code subagents" snippet shows `--loop=vscode`.

#### Playwright MCP (getting started)
URL: https://playwright.dev/docs/getting-started-mcp
- Prereqs: Node.js 20+, an MCP client.
- Standard config `npx @playwright/mcp@latest`; VS Code `code --add-mcp ...`; Claude Code `claude mcp add playwright npx @playwright/mcp@latest`.
- Core concepts: accessibility snapshots with `[ref=eN]`; no vision model required.
- `browser_run_code_unsafe` for complex interactions — "RCE-equivalent — only enable it for trusted MCP clients".
- Network monitoring/mocking, console messages, storage state, cookie management.
- WebMCP tools exposed as `webmcp_<tool>`; treat as untrusted input.
- Headed by default; `--headless`; `--browser=chrome|firefox|webkit|msedge`.
- Profile modes: persistent (default), `--isolated` (+ `--storage-state`), `--extension`.
- `--idle-timeout` (headless browsers closed after one hour without tool calls; `0` disables); `--shared-browser-context` interaction.
- `--config path/to/config.json`; standalone HTTP server `--port 8931` → `http://localhost:8931/mcp`; `PLAYWRIGHT_MCP_PING_TIMEOUT_MS`.

#### Coding agents (playwright-cli getting started)
URL: https://playwright.dev/docs/getting-started-cli
- `playwright-cli` vs MCP positioning (CLI for coding agents; MCP for specialized agentic loops).
- Install: `npm install -g @playwright/cli@latest`, or `npm install -D @playwright/cli@latest` + `npx playwright cli --help`.
- Skills: `playwright-cli install --skills`, `-g`, `--skills=agents`.
- Core commands: `open`, `goto`, `click`, `type`, `fill`, `select`, `check`, `uncheck`, `hover`, `drag`, `upload`, `close`; `snapshot`, `screenshot` (`--filename`, `--hires`), `pdf`; `go-back`, `go-forward`, `reload`; keyboard/mouse; tabs; network (`requests`, `request <num>`, `route`, `route-list`, `unroute`); storage; devtools (`console`, `eval`, `run-code`, `tracing-start/stop`, `video-start/chapter/stop`).
- Targeting: refs, CSS, `role=button[name=Submit]`, `>>` chaining.
- WebMCP: `webmcp-list`, `webmcp-call <name> [--params]`.
- Sessions: in-memory by default; `--persistent`; `-s=name`; `PLAYWRIGHT_CLI_SESSION`; `list`, `close-all`, `kill-all`, `delete-data`; one-hour idle shutdown for headless sessions (`open --idle-timeout=<ms>`, `timeouts.idle`).
- Monitoring: `playwright-cli show` dashboard.
- Config: `--headed`, `--browser`, `--config`, auto-loaded `.playwright/cli.config.json`; `attach --extension`.

#### MCP pages read (https://playwright.dev/mcp/...)
`introduction`, `installation`, `capabilities`, `snapshots`, `vision-mode`, `configuration/options`, `configuration/user-profile`, `configuration/browser-extension`, `clients/vscode`, `clients/cursor`, `clients/windsurf`, `clients/claude-code`, `clients/claude-desktop`, `clients/other-clients`, `tools/navigation`, `tools/interaction`, `tools/forms`, `tools/keyboard-mouse`, `tools/file-upload`, `tools/dialogs`, `tools/tabs`, `tools/waiting`, `tools/screenshots`, `tools/pdf`, `tools/assertions`, `tools/code-execution`, `tools/console`, `tools/devtools`, `tools/network-mocking`, `tools/storage`, `tools/tracing`, `tools/video` (32 pages).

#### agent-cli pages read (https://playwright.dev/agent-cli/...)
`introduction`, `installation`, `quick-start`, `skills`, `sessions`, `snapshots`, `vision-mode`, `capabilities` (Command Reference), `configuration`, `commands/attach`, `commands/codegen`, `commands/console-eval`, `commands/dialogs`, `commands/interaction`, `commands/keyboard-mouse`, `commands/navigation`, `commands/network-routing`, `commands/screenshots-pdf`, `commands/storage`, `commands/tabs`, `commands/test-debugging`, `commands/tracing`, `commands/video-recording` (23 pages).

#### GitHub READMEs read
- https://raw.githubusercontent.com/microsoft/playwright-mcp/main/README.md (1747 lines)
- https://raw.githubusercontent.com/microsoft/playwright-cli/main/README.md (925 lines)

---

---

## 7. Things that are easy to get wrong / changed recently

### 7.0 Top list (current docs versus commonly repeated older advice)

1. **Version drift on the docs site itself.** npm `latest` is 1.66.0 (2026-12-10), the docs describe 1.65, and Docker/CI snippets pin `v1.64.1`. Always match the image tag and docs to the installed `@playwright/test`.
2. **Page objects with field initializers break since 1.65.** `readonly submit = this.page.getByRole(...)` next to `constructor(private readonly page: Page)` throws because `useDefineForClassFields` is now honoured. Assign locators inside the constructor (as the POM docs page does) or set `"useDefineForClassFields": false`.
3. **Node.js 22 / 24 / 26 only.** Node 18 and 20 are out.
4. **`-u` is not "update everything".** `--update-snapshots` modes are `all`, `changed`, `missing`, `none`, `default`; bare `-u` means `changed`; with no flag (`default`) a missing snapshot is written and the test fails; `missing` writes and passes.
5. **Shared-resource tests: use locks, not serial mode or `workers: 1`.** `{ lock: 'name' }`, `test.describe.configure({ lock })`, built-in `'-exclusive-'`. Serial mode is "not recommended"; `test.describe.serial` / `test.describe.parallel` are in the Deprecated section of the `test` API (use `test.describe.configure({ mode })`).
6. **Auth setup: a `setup` project with `dependencies`** is the documented default; `globalSetup` is the lesser option (no trace, no fixtures, no report entry).
7. **Component testing is no longer `mount(<Button />)`.** It is stories + gallery with `mount('story/id')` from plain `@playwright/test`; the `experimental-ct-*` packages are frozen/removed.
8. **Actionability has a "not inert" check** (1.65), on top of visible, stable, receives events, enabled, editable.
9. **Visible-only matching:** `locator.visible()` (1.63) replaces `:visible`; 1.66 adds `locateOnlyVisible`. Elements in hidden iframes are hidden (1.64).
10. **Removed APIs still seen in tutorials:** `page.accessibility` (1.57), `_react` / `_vue` selectors and `:light` (1.58), `devtools` launch option (1.58), `-gv` (1.54), `videosPath` / `videoSize`, `Locator.ariaRef()` (1.60), `backgroundPages()` now empty (1.56), MV2 extensions (1.55). `ElementHandle` is class-level Discouraged; `Logger` is class-level Deprecated; `page.waitForNavigation`, `locator.type`, `page.$`, `page.waitForSelector`, `page.waitForTimeout` sit in the Deprecated sections of their API pages.
11. **Trace and video share 7 modes:** `off`, `on`, `retain-on-failure`, `retain-on-first-failure`, `retain-on-failure-and-retries`, `on-first-retry`, `on-all-retries`. The videos and trace-viewer guide pages list fewer; the `use` options page and API are right.
12. **CI:** docs say caching browser binaries is not recommended; set `globalTimeout` in config instead of `timeout-minutes`; samples use `actions/checkout@v6`, `actions/setup-node@v6`, `actions/upload-artifact@v5`, `if: ${{ !cancelled() }}`.
13. **Reporters:** default is `list` locally and `dot` on CI. New `failures` and `perfetto` reporters, `onlyFailures`, `--add-reporter` (adds) versus `--reporter` (replaces). Blob reporter clears its output dir (matters for sharding + `merge-reports`).
14. **Sharding:** a sharded run with zero matching tests across all shards now fails unless `--pass-with-no-tests`.
15. **Retries:** `retryStrategy` `'immediate' | 'isolated'` (1.62), plus `'deferred'` and conditional retry rules in 1.66. The test-retries guide page did not mention any of these at fetch time; the TestConfig API page documents `retryStrategy` (Added in v1.62).
16. **Projects:** `default: false` (1.64) means a plain `npx playwright test` no longer necessarily runs every project; `--project="*"` does. The test-projects guide page still says all projects run by default.
17. **Chromium is Chrome for Testing** since 1.57 (headless uses `chrome-headless-shell`); extensions need `channel: 'chromium'` + persistent context, and work headless.
18. **API testing changes (1.65):** `params` are appended to an existing query string; cookie matching follows RFC 6265; proxy credentials are not sent to sites; request context has its own `addCookies` / `cookies` / `clearCookies`; `request.get<T>()` types `json()`.
19. **Timeouts:** the test runner has no default action or navigation timeout; only the 30 s test timeout and 5 s expect timeout. `expect.toPass` defaults to timeout 0; `expect.poll` to 5 s.
20. **Agents:** docs now point coding agents at `playwright-cli` + skills rather than MCP; MCP "vision mode" is `--caps=vision`; the MCP code tool is `browser_run_code_unsafe`; test agents are created with `npx playwright init-agents --loop=vscode|claude|codex|opencode` and must be regenerated after each Playwright upgrade.
21. **`--run-agents <mode>` and `page.perform`** appear in the CLI options table only. No `perform` member exists on the Page API page and the test-agents page does not explain it. Treat as UNVERIFIED until the docs describe it.

### 7.1 Notes per slice (verbatim from the page-by-page read)

#### Slice A1
- Supported Node.js is 22.x / 24.x / 26.x only (intro). Older courses saying Node 18 or 20 are out of date. macOS minimum is 14; Ubuntu 22.04/24.04/26.04; Debian 12/13.
- Scaffold listing shows only `tests/example.spec.ts` — no `tests-examples/demo-todo-app.spec.ts` is mentioned on the intro page.
- The generated GitHub Actions workflow no longer sets `timeout-minutes: 60`; docs say to set `globalTimeout` in config instead so reporters still produce a report. Action versions shown: `actions/checkout@v6`, `actions/setup-node@v6`, `actions/upload-artifact@v5`, `if: ${{ !cancelled() }}`.
- `globalTimeout: 60 * 60 * 1000` is now part of the "Basic Configuration" example.
- `trace` AND `video` have 7 modes: `off`, `on`, `retain-on-failure`, `retain-on-first-failure`, `retain-on-failure-and-retries`, `on-first-retry`, `on-all-retries` (video used to have only 4).
- `reducedMotion`, `forcedColors`, `contrast` are standalone `use` options (not only via `page.emulateMedia` / `contextOptions`).
- Test locks (`{ lock: 'name' }`, `test.describe.configure({ lock })`, built-in `'-exclusive-'`) are the documented way to serialize tests around a shared resource — instead of `workers: 1` or serial mode. Serial mode is explicitly "not recommended".
- `--shuffle [seed]` exists for random test order.
- `-G` is the short form of `--grep-invert` (the old `-gv` is gone from the table).
- `--add-reporter` adds a reporter without replacing configured ones (`--reporter` replaces).
- New reporter names appear in CLI help text: `failures`, `perfetto`, `null`.
- `--debug [mode]` takes an optional mode: `inspector` (default) or `cli`.
- `--update-snapshots [mode]` values are `all`, `changed`, `missing`, `none`, `default`; bare `-u` means `changed` (not "all"); plus `--update-source-method` (`patch`, `3way`, `overwrite`).
- `--run-agents <mode>` and `page.perform` are mentioned in the CLI table (agent-generated code) — cross-check with the test-agents page.
- `--last-failed-file` / `PLAYWRIGHT_LAST_RUN_OUTPUT_FILE` allow a custom last-run file (useful per shard).
- `npx playwright install` has `--only-shell`, `--no-shell`, `--no-remove`, `--list`, `--no-progress`; there is an `npx playwright uninstall` and `npx playwright clear-cache`; `PLAYWRIGHT_TRANSFORM_CACHE_DIR` env var.
- Project dependencies are the recommended global setup; `globalSetup` is documented as the lesser option (no report, no trace, no fixtures, ignores `headless`/`testIdAttribute`).
- Context options from `use` are inherited by ANY context created via the runner's Playwright instance (including `browser.newContext()` and `launchPersistentContext()`), not only the built-in `context` fixture.
- Fixture options `box: true` / `box: 'self'` and `title` exist; `mergeTests` combines fixture sets.
- `--project` supports `*` wildcard. (Project `default: false` and Bun support are from release notes; not mentioned on these 15 pages.)
- Annotations page still shows only the condition+description and title forms of `test.skip`; the description-only `test.skip('reason')` from the 1.65 release notes is not shown on this page.

#### Slice A2
- Default reporter differs by environment: `list` locally, `dot` on CI (test-reporters page). The HTML report is not the built-in default; it comes from config.
- New reporters: `failures` (live failure output, no progress) and `perfetto` (Trace Event Format timeline, default `test-results/perfetto.json`, `.gz` supported). New `onlyFailures` option on `html`, `json` and `junit`; `omitTags` on `list`, `line`, `dot`, `failures`, `junit`, `github`.
- HTML reporter has newer options that older material lacks: `title`, `noCopyPrompt`, `noSnippets`, `doNotInlineAssets`, `mergeFiles`, `onlyFailures`; `npx playwright show-report` accepts a `.zip` directly.
- Blob reporter deletes existing content of its output dir before writing; file name includes a hash of `--grep`/`--grep-invert`/`--project`/`testConfig.tag`/file filters.
- `--update-snapshots` has named modes: `default` (no flag; missing snapshots are written but the test FAILS), `missing` (written and the test passes), `changed` (what bare `-u` does), `all`, `none`. Bare `-u` does not regenerate matching snapshots. Plus `--update-source-method` = `patch` (default) | `3way` | `overwrite` for inline aria snapshots.
- Visual snapshots can be WebP: name with `.webp` or `expect: { toHaveScreenshot: { type: 'webp' } }`. PNG is still the default.
- `toMatchAriaSnapshot` works on `page` as well as `locator`; `/children: equal | deep-equal | contain` and config `expect.toMatchAriaSnapshot.children` / `pathTemplate`; `.aria.yml` files are stored once (not per browser).
- `expect.toPass` has timeout 0 by default and ignores the configured expect timeout; `expect.poll` defaults to 5 s. `expect.soft.poll(...)` exists.
- New-looking matchers in the list: `toContainClass()`, `toHaveAccessibleDescription()`, `toHaveAccessibleName()`, `toHaveRole()`, asymmetric `expect.arrayOf()`.
- Timeouts: action and navigation timeouts have NO default in the test runner (only the 30 s test timeout and 5 s expect timeout apply); the docs say you should not need to change the low-level ones. Library mode instead defaults to 30 s for most operations.
- `webServer.port` is deprecated - use `url`. `url` counts 2xx, 3xx, 400, 401, 402, 403 as ready. New `wait` (stdout/stderr regex with named groups exported as env vars), `gracefulShutdown`, `name`.
- TypeScript: Playwright does not type-check; only a fixed list of tsconfig options is honoured; `useDefineForClassFields` is now followed (default on for ES2022+ or no `target`), which breaks page-object field initializers that read constructor parameter properties such as `readonly submit = this.page.getByRole(...)` (see 1.65 release notes) - initialize in the constructor or set it to `false`.
- A test failure discards the whole worker process and `beforeAll` re-runs in the new worker - `beforeAll` is not "once per file" when failures happen.
- Sharding is file-level unless `fullyParallel: true`; statically skipped tests are not counted for balancing. GitHub example uses `actions/checkout@v6`, `actions/setup-node@v6`, `upload-artifact@v5`, `download-artifact@v5` with `merge-multiple: true`.
- UI Mode does not run setup-project dependencies automatically; run setup tests manually first. `--ui-host` / `--ui-port` expose traces and secrets to whoever can reach the port.
- Codegen: Chrome 136+ blocks automation of the default user data directory; `--save-storage` also includes IndexedDB; new `--http-credentials` and `--user-data-dir`.
- Guide pages lag the release notes in places (do not treat the guides as complete): test-retries does not mention `retryStrategy: 'isolated'`; test-projects says all projects run by default and does not mention `default: false`; trace-viewer lists only five trace modes (omits `'retain-on-first-failure'` and `'retain-on-failure-and-retries'`); test-snapshots/aria pages do not mention the 1.65 hidden-text change. These items need the API reference pages (TestConfig / TestProject / TestOptions) for confirmation.
- Best-practices still says: CI debugging via traces rather than videos/screenshots, do not set `trace: 'on'` globally, use Linux on CI, install only needed browsers (`npx playwright install chromium --with-deps`), lint with `@typescript-eslint/no-floating-promises`.

#### Slice B
- **`inert` is now an actionability check.** The actionability table has a sixth column, "Not Inert", for `check`, `click`, `dblclick`, `setChecked`, `tap`, `uncheck`, `fill`, `clear`, `selectOption`. Older material lists five checks (and often only four for click).
- **`locator.visible()` is the documented way to match only visible elements**; `:visible` still works but the page says to prefer the shortcut. For invisible elements use `locator.filter({ visible: false })`.
- **`locator.within(parent)` is in the main Locators guide** as a locator operator alongside `and()` and `or()`.
- **React and Vue selectors are gone** from the Other locators page (no `_react=` / `_vue=` sections), consistent with their removal in 1.58.
- **Layout selectors (`:right-of`, `:left-of`, `:above`, `:below`, `:near`) are marked deprecated** and may be removed.
- **`ElementHandle` is labelled "Discouraged"**; `page.$()` / `page.$$()` appear only on the Handles page.
- **`locator.type()` does not appear anywhere**; character typing is `locator.pressSequentially()`, and even that carries a caution to use `fill()` instead.
- **No `networkidle` and no `page.waitForNavigation()`** on the Navigations page; the only explicit wait taught is `page.waitForURL()`.
- **BFCache is disabled by default and BFCache restores are unsupported** — a newer section on the Navigations page.
- **Glob `?` matches only a literal question mark**, not "any single character"; the glob must match the whole URL.
- **Route handlers cannot see or override `Cookie`, `Host`, `Accept-Encoding`, `Content-Length`, `Sec-Fetch-*`**; a `cookie` header given to `route.continue()` is ignored. Redirect chains call the handler once.
- **Auth: the documented default is a `setup` project with `dependencies`**, not `globalSetup`. UI mode skips the setup project unless it is enabled in the filters.
- **`storageState({ indexedDB: true })`** is needed for IndexedDB-based auth (Firebase); it is off by default. The page says storage state also covers passkeys (WebAuthn), but session storage still needs the manual `addInitScript` recipe.
- **Clock: `setFixedTime` is the recommended default**, `install` is for cases needing timer control, and `install` must precede any other clock call. `Temporal.Now` is in the list of faked globals.
- **Dialogs are auto-dismissed without a listener**, and a listener that does not accept/dismiss hangs the action.
- **Accessibility testing is `@axe-core/playwright` only**; there is no `page.accessibility` on the page.
- **Not on these guide pages (release notes only, so treat as API-reference topics):** `page.frameLocator()` with no selector, `page.localStorage` / `page.sessionStorage`, `browserContext.credentials` (passkeys), `locator.drop()`, the `scroll` action option, `dialogclosed`, `apiRequestContext.addCookies()/cookies()/clearCookies()`, typed `request.get<T>()`. The guides have not been updated to teach them.

#### Slice C
- Component testing is a different product now. Docs describe a "stories and gallery" model driven by the built-in `mount` fixture of plain `@playwright/test`: `mount('components/Button/Primary')` takes a story id STRING, not JSX. `@playwright/experimental-ct-react`, `-ct-react17`, `-ct-vue` are "removed and no longer published" (docs page) / "will no longer be updated" (1.63 release notes); `-ct-svelte` was removed in 1.59. `ctViteConfig`, `ctPort`, `ctTemplateDir`, `playwright/index.html`, `beforeMount`/`afterMount`, `hooksConfig`, `router` fixture are all gone. The page title no longer says "experimental". Any course lecture showing `mount(<Button />)` is obsolete; users on the old packages are told to stay on 1.62 while migrating.
- Component testing setup is agent-first: step 1 is `npx playwright init-skills` and asking a coding agent to use the `playwright-component-testing` skill; the gallery spec lives in the skill's `references/gallery-spec.md`.
- New config option seen only here: `reuseContext: true` (reuse browser context between tests in a worker) paired with `serviceWorkers: 'block'`.
- Testing Library migration guide is rewritten for stories: `render()` → story export + `mount(id)`, `rerender` → `component.update(props)`.
- Chrome for Testing vs. docs text: release notes 1.57 say Playwright runs Chrome for Testing builds (headed `chrome`, headless `chrome-headless-shell`; Linux arm64 added in 1.63), but the Browsers page still says "by default, Playwright uses open source Chromium builds". Teach it as: default headless = "chromium headless shell"; `channel: 'chromium'` = new headless mode (real browser); flags `--only-shell` and `--no-shell` control which binaries are downloaded.
- Chrome extensions: must use bundled Chromium with `channel: 'chromium'` and a persistent context — "Google Chrome and Microsoft Edge removed the command-line flags needed to side-load extensions". Headless extension testing works via `channel: 'chromium'` (older advice said extensions require headed mode). Only MV3 service workers are shown (MV2 support dropped in 1.55; `backgroundPages()` deprecated in 1.56). MV3 idle suspension is handled transparently; in-flight `evaluate()` throws `"Service worker restarted"`.
- Service worker network events are no longer behind an experimental env var on the docs page: SW requests are reported/routable through BrowserContext by default (Chromium only). Release notes 1.57 give the opt-out `PLAYWRIGHT_DISABLE_SERVICE_WORKER_NETWORK`.
- Videos guide lags the release notes: the page shows 4 modes and `fontSize`; release notes add `'on-all-retries'`, `'retain-on-first-failure'`, `'retain-on-failure-and-retries'` (1.61), `fps` + CSS `style` (replacing deprecated `fontSize`) and VP9 encoding (1.64). The `show: { actions, test }` annotation options (1.59) ARE on the page. Default video size: viewport scaled to fit 800x800.
- Screenshots guide does not mention WebP; WebP support is only in release notes (1.62, 1.64 `toHaveScreenshot: { type: 'webp' }`).
- CI guide: recommends `workers: process.env.CI ? 1 : undefined` AND now says "Always set a global timeout in CI" (`globalTimeout`), deliberately leaving out GitHub `timeout-minutes` from the samples. Action versions in samples: `actions/checkout@v6`, `actions/setup-node@v6`, `actions/upload-artifact@v5`, `if: ${{ !cancelled() }}` (not `always()`), `node-version: lts/*`.
- CI guide: "Caching browser binaries is not recommended" — contradicts the very common advice to cache `~/.cache/ms-playwright`.
- CI guide: fail-fast pattern with `--only-changed=origin/$GITHUB_BASE_REF` (needs `fetch-depth: 0`), explicitly a heuristic — always follow with the full run.
- Docker: image tags are `noble` (default), `jammy`, and new `resolute` (Ubuntu 26.04); no `focal`. "Build your own image" uses `FROM node:26-bookworm`; release notes 1.65 say official images ship Node.js 26 (1.57 moved 22 → 24). Azure Pipelines samples still use Node `'22'`.
- Docker/CI pages pin `v1.64.1` while the release-notes page tops out at 1.65 and npm `latest` is 1.66.0 — copy the tag that matches the installed `@playwright/test`, never the one printed in the docs.
- Docker remote execution is documented as `npx playwright run-server` + `PW_TEST_CONNECT_WS_ENDPOINT` (no config change needed), with `--add-host=hostmachine:host-gateway` for reaching host servers. Alpine/musl is unsupported.
- Browser install housekeeping that is newer than most tutorials: `npx playwright install --list`, `npx playwright uninstall [--all]`, `--no-remove` / `PLAYWRIGHT_SKIP_BROWSER_GC=1`, `PLAYWRIGHT_DOWNLOAD_CONNECTION_TIMEOUT` (actually an idle timeout, default 30 s).
- Selenium Grid remains "experimental", Chrome/Edge only, driven purely by env vars (`SELENIUM_REMOTE_URL`, `SELENIUM_REMOTE_CAPABILITIES`, `SELENIUM_REMOTE_HEADERS`).
- Touch events page is titled "(legacy)" — it covers manual `dispatchEvent` of TouchEvents only.
- Supported languages: .NET now lists "xUnit v3" base classes alongside MSTest, NUnit, xUnit.
- Canary: three npm dist tags `latest` / `next` (daily) / `beta` (after release branch cut); `next` docs are revealed by pressing Shift 5 times on playwright.dev.

#### Slice D
- **MCP is headed by default; playwright-cli is headless by default.** MCP's default profile is persistent on disk; the CLI's default is in-memory.
- **The official docs now steer coding agents (Claude Code, Copilot) to `playwright-cli` + skills, not MCP.** MCP is positioned for "specialized agentic loops".
- **Tool name is `browser_run_code_unsafe`** (documented as RCE-equivalent), not `browser_run_code`.
- **Element tools take `target`** (a ref or a selector/locator string). The README shows `element` as an optional human-readable description only.
- **Only core tools are on by default.** Network mocking, storage/cookies, assertions (`browser_verify_*`, `browser_generate_locator`), tracing/video, PDF, coordinate mouse tools and `browser_get_config` each need `--caps=...`.
- **"Vision mode" is just `--caps=vision`** — there is no separate `--vision` flag on any page read.
- **No forward/reload MCP tool**: re-navigate or use `browser_run_code_unsafe`. The CLI does have `go-forward` and `reload`.
- **Single tab tool**: `browser_tabs` with `action: list|new|close|select`.
- **Dialogs and file choosers block every other tool** until handled (`browser_handle_dialog` / `browser_file_upload`; CLI `dialog-accept`/`dialog-dismiss`/`upload`).
- **Origin allow/block lists, the file-access guardrail and `--secrets` are explicitly "not a security boundary".**
- **Idle timeout**: headless MCP browsers and headless CLI sessions shut down after one hour idle; with `--isolated` the in-memory state is lost.
- **`--isolated` cannot be combined with `--user-data-dir`**; a persistent profile can be used by one browser at a time.
- **PDF is Chromium-only.**
- **Test agents**: the init command is `npx playwright init-agents --loop=<vscode|claude|codex|opencode>`; definitions must be regenerated on every Playwright upgrade; the healer may **skip** a test instead of fixing it.
- **Docs inconsistencies to avoid repeating as fact**: test-agents page labels a `--loop=vscode` snippet as "Claude Code subagents"; persistent profile dir is `ms-playwright-mcp` on one page and `ms-playwright` on another and in the README; README `--caps` row lists only three values; refs are "every node" (MCP page) vs "only interactive elements" (CLI page); `--raw` strips the snapshot (docs) vs keeps it (README); video default WebM (docs) vs MP4 in Chromium (README); `browser_wait_for` combination semantics differ.
- **playwright.dev lags the READMEs**: emulation commands (`set-color-scheme` etc.), `browser_emulate_media`, `route --abort/--body-file/--upstream`, snapshot revisions/diffs, `--bind`, `--no-webmcp`, `--redact-url-params`, INI config and extension tab-group options appear only in the GitHub READMEs.
- **`config-print`** appears only on the agent-cli configuration page, not in the command reference or README.
- Bundled entry points `npx playwright mcp` and `npx playwright cli` come from the 1.62 release notes; `npx playwright cli` is confirmed on the agent-cli installation page (needs Playwright 1.59+), `npx playwright mcp` is not mentioned on any MCP page read.


---

## 8. Pages not fetched, and UNVERIFIED items

Fetch failures: **none**. All 130 playwright.dev URLs requested (74 `/docs/*` incl. release notes, `/docs/api/class-playwright`, 32 `/mcp/*`, 23 `/agent-cli/*`) plus the other 73 `/docs/api/class-*` pages returned HTTP 200. The two GitHub READMEs (microsoft/playwright-mcp, microsoft/playwright-cli), the GitHub releases API and the npm registry also returned 200.

Limits and UNVERIFIED items:
- **1.66 on playwright.dev: UNVERIFIED.** The site had not been redeployed for 1.66 at fetch time. The 1.66 digest comes only from the GitHub release body. Pages it links to (for example `test-retries#conditional-retries`) did not yet contain that content.
- **API class pages were not read end to end.** They were fetched and indexed (member names, Deprecated sections, class-level labels) and spot-read for `retryStrategy`, `testProject.default`, `test.skip` signatures, locks and `reuseContext`. Per-option details of individual methods are not inventoried here.
- **Release notes older than 1.54** were fetched but not digested.
- **Images, videos and one-click install buttons** on the pages are not captured (text only). The test-agents page shows its prompt examples as screenshots, so their wording is UNVERIFIED.
- **Tabbed content** (npm/yarn/pnpm, Bash/PowerShell, Test/Library) was flattened in order; nothing was dropped, but one code sample under "Recording a HAR file" on the mock page did not convert.
- **Test agents:** where agent definition files are written for Claude Code, Codex and OpenCode, which MCP tools the agents call, and any model requirements are not stated on the page: UNVERIFIED.
- **`page.perform` / `--run-agents`:** mentioned only in the CLI options table: UNVERIFIED.
- **`npx playwright mcp`:** stated in the 1.62 release notes only; not on any `/mcp/*` page.
- **Other language flavours** (`/python`, `/java`, `/dotnet`) were out of scope and not fetched.
- **Docs-internal contradictions** recorded as found, not resolved: Browsers page says "open source Chromium builds" versus Chrome for Testing in the 1.57 notes; videos / trace-viewer / test-retries / test-projects guides lag the API reference; MCP profile directory name and `--caps` list differ between playwright.dev and the README (see section 6).
