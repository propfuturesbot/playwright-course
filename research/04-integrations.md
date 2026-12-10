# 04 - Integrations research for the Playwright Test (TypeScript) course

Researched 2026-12-10. Everything here was fetched that day from vendor docs, the npm registry (`npm view`), the GitHub API, the MCR tag list, or by running the real CLI (`playwright@1.66.0`, `allure@3.34.1`) in a scratch folder. Anything I could not confirm from a primary source is marked **UNVERIFIED**.

Conventions: "npm" = version returned by `npm view <pkg> version` on 2026-12-10.

## Baseline: Playwright itself

- `@playwright/test` **1.66.0** was published to npm on 2026-12-10 (19:55 UTC), the same day as this research. Previous: 1.65.2, 1.65.1, 1.65.0, 1.64.1.
- playwright.dev had **not caught up**: release notes top entry is 1.65, and the Docker/CI pages still show `v1.64.1`. Docker tags `v1.66.0`, `v1.66.0-noble`, `-jammy`, `-resolute` already exist on MCR.
- 1.65 highlights (release notes): Node.js 20 no longer supported; Docker images ship Node.js 26; new `failures` reporter; `onlyFailures` for html/json/junit; sharded runs fail with "No tests found" unless `--pass-with-no-tests`; Bun runner (`bunx --bun playwright test`).
- 1.62: MCP server and CLI are bundled: `npx playwright mcp` and `npx playwright cli`. 1.63: `--add-reporter`, `perfetto` reporter. 1.64: `--shuffle`, WebMCP, `default` project option.
- 1.66 release notes were not on the site yet: **UNVERIFIED** what is new in 1.66.

Sources: https://playwright.dev/docs/release-notes , https://mcr.microsoft.com/v2/playwright/tags/list , npm registry.

---

## 1. Allure

### Verified path

Packages (npm): `allure-playwright` **3.16.0** (peer dep `@playwright/test >=1.62.0`), `allure-js-commons` **3.16.0**, `allure` (Allure Report 3 CLI) **3.34.1** (engines `node >=22.18.0`), `allure-commandline` (Allure 2, Java) **2.46.2**.

Install (docs): `npm install --save-dev @playwright/test allure-playwright` and, for the Allure 3 CLI, `npm install --save-dev allure`.

Reporter (docs, verbatim):

```ts
reporter: [["line"], ["allure-playwright"]],
// with options
["allure-playwright", { resultsDir: "allure-results" }]
```

Options documented: `resultsDir`, `environmentInfo`, `detail` (hides auto hook steps). `suiteTitle` is not on the page (**UNVERIFIED** whether it still exists).

Runtime API:

```ts
import * as allure from "allure-js-commons";
await allure.owner("John Doe");
await allure.tags("Web interface", "Authentication");
await allure.step("Step 1", async () => { /* nested steps allowed */ });
await allure.attachment("Text file", "This is the file content.", ContentType.TEXT);
// allure.attachmentPath(...) for files
```

There is also a metadata-in-title form: `@allure.label.owner:JohnDoe`.

Allure 2 vs Allure 3:

- Allure 2 = Java CLI (`allure-commandline`, brew, etc.). History = copy `allure-report/history` into `allure-results/history` before generating; keeps up to 20 runs.
- Allure 3 = TypeScript rewrite, npm package `allure`, plugin system. Config file is searched as `allurerc.js|mjs|cjs|ts|mts|cts|json|yaml|yml`.
- Allure 3 commands (from `npx allure --help`, 3.34.1): `generate`, `open`, `serve`, `run`, `watch`, `history`, `quality-gate`, `testplan`, `results pack/unpack`, report commands `awesome`, `classic`, `allure2`, `dashboard`, `csv`, `log`, `slack`, integrations `gh-workflow`, `gitlab`, `jira clear`, `testops-plan`, `migrate` (maps Allure 2 commands to 3), and a new `agent` family (`allure agent`, `agent inspect/query/select`) for AI-agent workflows.
- Config example (docs, shortened):

```js
import { defineConfig } from "allure";
export default defineConfig({
  name: "Allure Report",
  output: "./allure-report",
  historyPath: "./history.jsonl",
  qualityGate: { rules: [{ maxFailures: 5, fastFail: true }] },
  plugins: {
    awesome: { options: { reportName: "HelloWorld", singleFile: false, reportLanguage: "en" } },
  },
});
```

- Plugins: `awesome` (recommended UI), `classic`, `dashboard`, `log`, `csv`, `slack`. Awesome options: `singleFile`, `reportLanguage`, `groupBy`.
- History in Allure 3: one JSONL file at `historyPath`; `appendHistory` default true; `historyBaseUrl` adds links to older reports.

GitHub Actions + GitHub Pages (official guide, https://allurereport.org/docs/guides/github-pages/):

- Allure 2 flow: checkout `gh-pages` into `gh-pages/` (`if: always()`, `continue-on-error: true`) -> `simple-elf/allure-report-action` (inputs `gh_pages`, `allure_history`, `allure_results`) -> `peaceiris/actions-gh-pages@v4` publishing `allure-history`. Needs `permissions: contents: write` and Pages source = `gh-pages` branch.
- Allure 3 flow: `npm install -g allure` -> `allure generate <results> -o allure-report` -> `peaceiris/actions-gh-pages@v4`. The guide warns: "This Allure 3 example doesn't carry test history between runs."
- PR summary: `allure-framework/allure-action` (latest v0.13.0, 2026-11-25) posts a summary comment; needs `pull-requests: write` and `checks: write`; reads the Allure 3 output directory.
- Latest action tags (GitHub API): `simple-elf/allure-report-action` v1.15, `peaceiris/actions-gh-pages` v4.1.0.

### Free vs paid

- Allure Report 2 and 3, `allure-playwright`, the actions: free, open source, no account.
- Allure TestOps (qameta.io): paid, **$39/user/month** for both Cloud and On-premise; trial available, length not stated on the page (**UNVERIFIED**). No free tier shown.

### Gotchas

- `allure-playwright` 3.16 requires Playwright >= 1.62. The Allure 3 CLI needs Node >= 22.18.
- Allure 3 on GitHub Pages has no built-in history carry-over; you must persist `history.jsonl` yourself (commit it to `gh-pages`, cache or artifact). That is a course build, not a documented recipe.
- The old doc URL `allurereport.org/docs/integrations-github/` and `/docs/install/` return 404; the Allure 2 install page moved.
- `environmentInfo` is only saved from the latest run when results are merged.
- The Allure 2 action in the official guide is third-party (`simple-elf`).

### Sources

- https://allurereport.org/docs/playwright/
- https://allurereport.org/docs/v3/ , https://allurereport.org/docs/v3/install/ , https://allurereport.org/docs/v3/configure/
- https://allurereport.org/docs/history-and-retries/
- https://allurereport.org/docs/guides/github-pages/
- https://github.com/allure-framework/allure-action
- https://qameta.io/pricing/

---

## 2. Datadog Test Optimization (formerly CI Visibility / Test Visibility)

### Verified path

Packages (npm): `dd-trace` **6.27.0** (engines `node >=22`; dist-tag `latest-node18` = 5.138.0), `@datadog/datadog-ci` **5.30.0**.

Supported versions (docs): dd-trace v6 -> Playwright **>= 1.38.0**, Node 22+. dd-trace v5 -> Playwright >= 1.18.0.

Native instrumentation (docs, verbatim):

```bash
yarn add --dev dd-trace
NODE_OPTIONS="-r dd-trace/ci/init" DD_TEST_SESSION_NAME=e2e-tests yarn test:e2e
```

Agentless env vars (GitHub-hosted runners): `DD_CIVISIBILITY_AGENTLESS_ENABLED=true` (required), `DD_API_KEY` (required), `DD_SITE` (if not US1, default `datadoghq.com`), optional `DD_SERVICE`, `DD_ENV`.

GitHub Actions: either set those env vars on the test step, or use `datadog/test-visibility-github-action@v3` (latest v3.6.0; title is now "Datadog Test Optimization GitHub Action") with `languages: js`, `api_key`, `site`, placed right before the test step.

Custom tags:

```js
const testSpan = require('dd-trace').scope().active()
testSpan.setTag('team_owner', 'my_team')
```

Features and Playwright support:

| Feature | Status for Playwright |
|---|---|
| Flaky Test Management (Active / Quarantined / Disabled / Fixed) | JS: quarantine/disable dd-trace 5.44.0+, attempt-to-fix 5.59.0+. Playwright not listed separately (**UNVERIFIED** per-framework) |
| Early Flake Detection | dd-trace >= 5.23.0, Playwright >= 1.38.0 (docs name Playwright explicitly). New tests are retried up to 10 times |
| Auto Test Retries | dd-trace >= 5.19.0; `DD_CIVISIBILITY_FLAKY_RETRY_ENABLED`, `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` (default 5) |
| Test Impact Analysis | **Not supported for Playwright.** Compatibility list is jest, mocha, cucumber-js, cypress, vitest only |
| RUM correlation | Automatic if the app under test uses Datadog Browser RUM; links test to session replay |
| Failure screenshots / videos | `DD_TEST_FAILURE_SCREENSHOTS_ENABLED`, `DD_TEST_FAILURE_VIDEOS_ENABLED`; media upload needs dd-trace 5.132.0+ / 6.21.0+ |
| Bits AI fix for flaky tests | Exists; eligibility thresholds apply |

JUnit XML alternative (docs, verbatim):

```bash
npm install -g @datadog/datadog-ci
DD_ENV=ci DATADOG_API_KEY=<api_key> DATADOG_SITE=<site> datadog-ci junit upload \
  --service my-api-service unit-tests/junit-reports e2e-tests/single-report.xml
```

Flags: `--service` (required), `--tags key:value`, `--xpath-tag key=expr`, `--logs`. Run it with `if: always()`.

Datadog Synthetic / Continuous Testing relation to Playwright: nothing found in Datadog docs that runs Playwright code as a Synthetic test. **UNVERIFIED / likely none.** Synthetic browser tests are Datadog's own recorder.

### Free vs paid

- Price list (datadoghq.com/pricing/list): Test Optimization, "Per active Git committer (3 times per month), per month": **$20 annual, $24 month-to-month, $29 on-demand**.
- No free tier for Test Optimization. Generic "Start Free Trial" button; trial length not stated on the page (commonly 14 days, **UNVERIFIED**).
- Early Flake Detection retries are not billed as test spans. `--logs` on JUnit upload is billed separately as logs.

### Gotchas

- Set `NODE_OPTIONS` only on the test step. At job level, `npm ci` tries to load `dd-trace/ci/init` before it is installed.
- `DD_API_KEY` alone does not enable agentless mode; `DD_CIVISIBILITY_AGENTLESS_ENABLED=true` is required.
- dd-trace v6 needs Node 22+. On older Node use the v5 line.
- JUnit upload uses `DATADOG_API_KEY` / `DATADOG_SITE` (different names from the tracer's `DD_API_KEY` / `DD_SITE`), loses distributed traces and most advanced features, and reports over 250 MiB may be truncated.
- Test Impact Analysis is on the pricing page as a headline feature but does not work with Playwright.
- Browser network calls and user actions are not captured unless the app has RUM.

### Sources

- https://docs.datadoghq.com/tests/ , https://docs.datadoghq.com/tests/setup/javascript/
- https://docs.datadoghq.com/tests/setup/junit_xml/
- https://docs.datadoghq.com/tests/flaky_tests/early_flake_detection/ , https://docs.datadoghq.com/tests/flaky_tests/auto_test_retries/
- https://docs.datadoghq.com/tests/flaky_management/
- https://docs.datadoghq.com/tests/test_impact_analysis/setup/javascript/
- https://www.datadoghq.com/pricing/list/ , https://www.datadoghq.com/pricing/?product=test-optimization
- https://github.com/DataDog/test-visibility-github-action

---

## 3. BrowserStack Automate

### Verified path

Packages (npm): `browserstack-node-sdk` **1.81.6**, `browserstack-local` **1.5.17**, `@percy/cli` **1.33.2**, `@percy/playwright` **1.1.3-beta.0** (the `latest` tag is a beta).

SDK path (recommended; overview page: "Use the BrowserStack SDK that allows you to integrate your test suites with BrowserStack Automate in minutes"):

```bash
npm i -D browserstack-node-sdk
npx setup --username 'YOUR_USERNAME' --key 'YOUR_ACCESS_KEY'   # writes browserstack.yml
npx browserstack-node-sdk playwright test
```

`browserstack.yml` keys seen in docs: `userName`, `accessKey`, `platforms` (os / osVersion / browserName / browserVersion, or deviceName), `buildName`, `projectName`, `browserstackLocal`, `testObservability: true`, `browserstackAutomation: true|false`, `selfHeal`. The official sample repo is `browserstack/node-js-playwright-browserstack` (branch `tra`). Node v16.20.1+ per the getting-started page; SDK >= 1.21.1 and Playwright >= 1.31 for reporting.

Raw CDP path (still documented, no deprecation note):

```
wss://cdp.browserstack.com/playwright?caps=<url-encoded JSON>
```

Caps: `browser` (`chrome`, `edge`, `playwright-chromium`, `playwright-firefox`, `playwright-webkit`), `os`, `os_version`, `browserstack.username`, `browserstack.accessKey`, `client.playwrightVersion`, `browserstack.local`, `browserstack.playwrightVersion` (`1.latest`, `1.latest-1`, or pinned).

Supported versions (docs table): Playwright 1.17.2 up to **1.65**; "two versions at a time" via `1.latest` / `1.latest-1`. 1.66 (released today) is not listed. From v1.57 tests run on Chrome instead of Chromium. OS: Windows 10/11, macOS Ventura to Tahoe, Android, iOS.

Real mobile: Android rows list Chrome on real devices (Galaxy S22 Ultra, Pixel 7 Pro, OnePlus 9...). iOS rows list Safari on iPhone/iPad, `osVersion` 17, 18 and later. The page does not say in one sentence "real devices" for Playwright iOS; the product page is titled "Scale Playwright Tests on Real Devices". Treat iOS Safari via Playwright as supported, exact mechanics **UNVERIFIED**.

BrowserStack Local: `browserstackLocal: true` in the yml (SDK starts the tunnel), or `browserstack.local` cap + the `browserstack-local` binary.

Test Reporting & Analytics (renamed from Test Observability): same SDK, `testObservability: true` and `browserstackAutomation: false` to report runs that execute locally or on any CI. The yml key is still `testObservability`.

Percy: `@percy/cli` + `@percy/playwright`, `percySnapshot(page, name)`, `npx percy exec -- npx playwright test`, `PERCY_TOKEN`. The Percy Playwright doc URL redirected and was not read: command details are from prior knowledge, **UNVERIFIED** against current docs.

GitHub Actions: store `BROWSERSTACK_USERNAME` / `BROWSERSTACK_ACCESS_KEY` as secrets and run `npx browserstack-node-sdk playwright test`. `browserstack/github-actions` latest v1.1.0 (2026-11-16) exists for env setup and Local.

### Free vs paid

- Free trial: BrowserStack's FAQ says Automate **60 minutes**, Live 30 minutes, App Automate 100 minutes, Percy 5,000 screenshots/month. An older BrowserStack blog says 100 Automate minutes. Use "60 to 100 minutes, one-time": exact figure **UNVERIFIED**. Trial parallels not stated.
- Paid Automate (annual billing): Desktop **$99/mo**, Desktop & Mobile **$175/mo**, Desktop & Mobile Pro **$225/mo**, each from 1 parallel.
- Open source program: free, unlimited Live + Automate + Percy, 5 parallels, 5 users, for the life of the project (application with project URL).
- Test Reporting & Analytics free plan limits: **UNVERIFIED** (only a competitor's page gave numbers).

### Gotchas

- The npm README for `browserstack-node-sdk` only mentions Jest/Mocha/Cucumber; Playwright usage is only in the web docs.
- Newest Playwright is not available on day one (docs at 1.65 while npm is 1.66). Pin with `browserstack.playwrightVersion`.
- WebKit removed on macOS Ventura and Sonoma. `chromefortesting` silently falls back to regular Chrome on mobile.
- `projectName` and `buildName` must stay static between runs; only letters, digits, `_`, `:`, `-`.
- Trial minutes are small: record the lecture in one take.

### Sources

- https://www.browserstack.com/docs/automate/playwright/overview
- https://www.browserstack.com/docs/automate/playwright/getting-started/nodejs
- https://www.browserstack.com/docs/automate/playwright/browsers-and-os
- https://www.browserstack.com/docs/automate/playwright/playwright-capabilities
- https://www.browserstack.com/docs/test-reporting-and-analytics/getting-started/javascript/playwright/integrate-your-tests
- https://www.browserstack.com/pricing , https://www.browserstack.com/open-source
- https://www.browserstack.com/support/faq/plans-pricing/plans/what-do-i-get-with-a-free-trial

---

## 4. Sauce Labs

### Verified path

Packages (npm): `saucectl` **0.217.0**, `@saucelabs/visual-playwright` **0.8.0**. Action: `saucelabs/saucectl-run-action` v4.5.0.

saucectl path (docs):

```bash
npm install -g saucectl
export SAUCE_USERNAME=... SAUCE_ACCESS_KEY=...     # or: saucectl configure
git clone https://github.com/saucelabs/saucectl-playwright-example.git
saucectl run
```

`.sauce/config.yml` (keys and values from the YAML reference):

```yaml
apiVersion: v1alpha          # only supported value
kind: playwright
sauce:
  region: us-west-1          # or eu-central-1
  concurrency: 2
  # tunnel: { name: your_tunnel_name, owner: ..., timeout: 30s }   # Sauce Connect
playwright:
  version: 1.63.0
  # configFile: optional, defaults to playwright.config.ts|js
rootDir: "./"
suites:
  - name: "chromium smoke"
    platformName: "Windows 10"
    testMatch: ["**/*.spec.js"]
    params:
      browserName: "chromium"   # chromium | firefox | webkit | chrome
artifacts:
  download: { when: always, match: [junit.xml], directory: ./artifacts/ }
```

Supported Playwright versions (docs table): latest is **1.63.0** (Node 24). Also 1.62.1, 1.61.1, 1.60.0, 1.58.x, 1.57.0, 1.56.1. npm is at 1.66.0, so Sauce is **three minor versions behind**. Each version has an end-of-life date about a year out.

Remote-connection option (newer, documented): Playwright over Sauce's Selenium Grid hub, no saucectl:

```bash
export SELENIUM_REMOTE_URL=https://ondemand.us-west-1.saucelabs.com:443/wd/hub
export SELENIUM_REMOTE_CAPABILITIES='{"platformName":"Windows 11","browserName":"chrome","sauce:options":{"devTools":true, ...username/accessKey...}}'
npx playwright test --headed --project "chromium"
```

Docs: "Only Google Chrome and Microsoft Edge are supported, as they provide CDP endpoints", and "we are actively developing a native WebSocket integration for enhanced performance". So there is no native `wss://` Playwright endpoint yet.

GitHub Actions:

```yaml
- uses: saucelabs/saucectl-run-action@v4
  env: { GITHUB_TOKEN: "${{ github.token }}" }
  with:
    sauce-username: ${{ secrets.SAUCE_USERNAME }}
    sauce-access-key: ${{ secrets.SAUCE_ACCESS_KEY }}
```

### Free vs paid

- Free trial (saucelabs.com/signup): **28 days, 60 minutes** of automated and live testing, 3 concurrent VMs, 50 AI requests, no credit card.
- Pricing page shows one self-serve plan (**$39/mo annual, $49 month-to-month**, 1 to 5 parallels) named "Live Testing", plus Enterprise. Whether saucectl Playwright automation is included in that self-serve plan is **UNVERIFIED** (the page text I got only described Live). The docs page only says macOS 14+ "requires an appropriate subscription".
- My own memory from the Mobilewright course (2026-12-10): Sauce real-device API returned "RDC Access API is available to enterprise plans only". That is real devices, not desktop Playwright.

### Gotchas

- saucectl bundles your project and runs it **inside a Sauce VM**; it is not a remote browser connection. Reports and traces come back as downloaded artifacts.
- Version lag: you must set `playwright.version` to a Sauce-supported version (max 1.63.0 today), so the course's 1.66 config will not run as is.
- "Using the HTML reporter and Trace Viewer will not work as expected." Do not set `launchOptions` in projects (breaks Chrome channel lookup).
- Test names with non-ASCII characters or emoji are rejected before execution.
- Firefox unsupported on macOS 15; WebKit broken on macOS 14 since Playwright 1.62; WebKit on Windows has SSL errors.
- Selenium Grid route is Chrome/Edge only.

### Sources

- https://docs.saucelabs.com/web-apps/automated-testing/playwright/
- https://docs.saucelabs.com/web-apps/automated-testing/playwright/quickstart/
- https://docs.saucelabs.com/web-apps/automated-testing/playwright/yaml/
- https://docs.saucelabs.com/web-apps/automated-testing/playwright/limitations/
- https://docs.saucelabs.com/web-apps/automated-testing/playwright/selenium-grid
- https://saucelabs.com/pricing , https://saucelabs.com/signup
- https://github.com/saucelabs/saucectl-run-action

---

## 5. Jira

### Verified path

There is no first-party "Playwright to Jira" reporter. Realistic options:

A. **Annotations and tags in Playwright (free, no plugin)**

```ts
test('checkout', {
  tag: '@smoke',
  annotation: { type: 'issue', description: 'https://yourco.atlassian.net/browse/SHOP-123' },
}, async ({ page }) => { /* ... */ });
// runtime
test.info().annotations.push({ type: 'issue', description: 'SHOP-123' });
```

Docs: "Playwright's built-in HTML reporter shows all annotations, except those where `type` starts with `_` symbol." Filter with `--grep @smoke`.

B. **Jira REST API v3 from a custom reporter (free)**: `POST https://<site>.atlassian.net/rest/api/3/issue` with Basic auth `email:api_token` (docs: basic auth "requires API tokens"; passwords deprecated). Body: `fields.project.key`, `fields.summary`, `fields.issuetype.name`, `fields.description` in Atlassian Document Format. The v3 reference page was too long to read through the fetch tool: body shape is from prior knowledge, **UNVERIFIED** today. Build the reporter with `onTestEnd` / `onEnd` and dedupe by a label or test id.

C. **Xray (paid app)**

- Package: `@xray-app/playwright-junit-reporter` **0.16.0** (npm; maintained by Xray staff; Apache-2). README: Playwright's built-in junit reporter lost Xray enhancements in v1.34; this package carries them.

```ts
reporter: [['@xray-app/playwright-junit-reporter', {
  embedAnnotationsAsProperties: true,
  embedTestrunAnnotationsAsItemProperties: true,
  ignoreTestCasesWithoutTestKey: false,
  textContentAnnotations: ['test_description', 'testrun_comment'],
  embedAttachmentsAsProperty: 'testrun_evidence',
  outputFile: './xray-report.xml',
}]]
// in the test
testInfo.annotations.push({ type: 'test_key', description: 'CALC-2' });
testInfo.annotations.push({ type: 'requirements', description: 'CALC-5,CALC-6' });
```

- Import (Xray Cloud REST v2): `POST https://xray.cloud.getxray.app/api/v2/authenticate` with `{client_id, client_secret}` (API key created in Xray Global Settings > API Keys), then

```bash
curl -H "Content-Type: text/xml" -X POST -H "Authorization: Bearer $token" --data @"data.xml" \
  "https://xray.cloud.getxray.app/api/v2/import/execution/junit?projectKey=XTP&testPlanKey=XTP-12"
```

Query params: `projectKey`, `testExecKey`, `testPlanKey`, `revision`. A `/multipart` variant takes extra JSON for issue fields.

D. **Zephyr (SmartBear; "Zephyr Scale" is now just "Zephyr", old Squad is "Zephyr Squad Cloud" legacy)**: token from Jira Settings > Apps > Zephyr API Access Tokens; upload

```bash
curl -H "Authorization: Bearer ${TOKEN}" -F "file=@results.xml" \
  "https://api.zephyrscale.smartbear.com/v2/automations/executions/junit?projectKey=JQA&autoCreateTestCases=true"
```

The endpoint and `autoCreateTestCases` come from SmartBear's TM4J doc via search results; the current API doc page returned empty. Treat the hostname as **UNVERIFIED** after the rename. Community npm `playwright-zephyr` 1.2.0 was last published 2025-01 (stale).

E. **Atlassian MCP server (agent workflows)**: official remote server at `https://mcp.atlassian.com/v2/mcp`, OAuth 2.1 by default, API token optional. Products: Jira, JSM, Confluence, Bitbucket, Loom and more. v1 tools move to v2 on 2027-03-01. Claude Code: `claude mcp add --transport http atlassian https://mcp.atlassian.com/v2/mcp` then `/mcp` to sign in. Some enriched search tools consume Rovo credits. Plan availability on Jira Free is not stated (**UNVERIFIED**).

F. Allure 3 also has `allure jira` commands, and Datadog can create Jira issues from flaky tests.

### Free vs paid

- Jira Free: up to **10 users**, 2 GB storage, 150 automation steps per month, community support. REST API and API tokens work on Free (not stated on the plan page; **UNVERIFIED** but long-standing). Standard price seen as $7.91/user/month in a search snippet (**UNVERIFIED**).
- Xray: paid Marketplace app with a free trial (30 days per third-party sources). No free plan. Cloud price for the up-to-10-users tier is disputed between sources ($10/month flat vs $0.83/user): **UNVERIFIED**; check the Marketplace pricing tab while logged in.
- Zephyr: paid Marketplace app with trial; pricing page 404: **UNVERIFIED**.
- Options A, B and E cost nothing beyond Jira itself.

### Gotchas

- Playwright's built-in `junit` reporter no longer documents `embedAnnotationsAsProperties`; use the Xray reporter package for properties.
- Xray Cloud uses its own API keys (client id/secret), not the Jira API token. Xray Server/DC uses different endpoints.
- A bug-per-failure reporter floods Jira unless you dedupe and only run it on the main branch.
- Jira descriptions in API v3 must be ADF JSON, not Markdown or wiki text.
- Marketplace apps bill per Jira user, so a 10-user Jira Free site still needs a paid app tier after the trial.

### Sources

- https://playwright.dev/docs/test-annotations
- https://developer.atlassian.com/cloud/jira/platform/basic-auth-for-rest-apis/
- https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/ (not fully read)
- https://docs.getxray.app/display/XRAYCLOUD/Testing+web+applications+using+Playwright
- https://docs.getxray.app/display/XRAYCLOUD/Import+Execution+Results+-+REST+v2
- https://docs.getxray.app/display/XRAYCLOUD/Authentication+-+REST+v2
- npm README of `@xray-app/playwright-junit-reporter` (https://github.com/Xray-App/playwright-junit-reporter)
- https://support.smartbear.com/zephyr/docs/en/rest-api/api-access-tokens-management.html
- https://support.smartbear.com/tm4j-cloud/docs/api-and-test-automation/junit-integration.html
- https://support.atlassian.com/atlassian-rovo-mcp-server/docs/getting-started-with-the-atlassian-remote-mcp-server/
- https://support.atlassian.com/jira-cloud-administration/docs/explore-jira-cloud-plans/

---

## 6. TestRail

### Verified path

Official path = TestRail CLI, a **Python** package: `pip install trcli` (PyPI **1.16.1**; README recommends Python 3.10+). README names Playwright among supported JUnit producers.

```ts
// playwright.config.ts
reporter: [['list'], ['junit', { outputFile: 'test-results/junit.xml' }]],
```

```bash
trcli -y \
  -h https://yourinstance.testrail.io \
  --project "My Project" \
  --username you@example.com --key <API_KEY> \
  parse_junit --title "Playwright run" -f "test-results/junit.xml"
```

Flag names verified from `trcli parse_junit --help` in the README: `-f/--file`, `--title`, `--case-matcher`, `--suite-id`, `--run-id`, `--plan-id`, `--milestone-id`, `--close-run`; global `-y` (auto-create) / `-n` (never create). The global `-h/--project/--username/--key` spelling is from prior knowledge of the CLI; confirm with `trcli --help`.

Case mapping (`--case-matcher auto | name | property`):

- `name`: `[C123] test name`, `[C123, C456] ...`, or `C200_C201_test...` in the testcase name. In Playwright simply title the test `[C123] logs in`.
- `property`: `<property name="test_id" value="C123"/>`. Playwright's built-in junit reporter does not emit annotation properties any more, so for this mode use `@xray-app/playwright-junit-reporter` with `embedAnnotationsAsProperties` and a `test_id` annotation (course build; **UNVERIFIED** end to end).
- `auto`: code-first, matches on an `automation_id` field and auto-creates cases with `-y`.
- Extra properties: `testrail_attachment`, `testrail_result_field`, `testrail_result_comment`, `testrail_result_step`.

Community reporters (npm): `playwright-testrail-reporter` **1.3.3** (last publish 2025-10; uses `C12345` in the title and `TESTRAIL_HOST/USERNAME/API_KEY/PROJECT_ID/SUITE_ID` env vars), `@zealteam/testrail-reporter` **1.3.0** (2026-04; `testrail.config.js`, multi-framework, screenshot/video attach).

TestRail API v2: `index.php?/api/v2/add_results_for_cases/<run_id>` etc. with Basic auth email + API key; API must be enabled in Administration > Site Settings > API.

MCP: **TestRail MCP is in open beta for TestRail Cloud** (testrail.com/mcp): OAuth or API key, beta seats limited, no endpoint URL published on the page. Community alternative: `uarlouski/testrail-mcp-server` (unofficial).

GitHub Actions: `actions/setup-python` + `pip install trcli`, then the `trcli` step with `if: always()` and secrets for user and key.

### Free vs paid

- No free plan. "every plan includes a 30-day free trial with no credit card required."
- Prices per user/month, annual billing: Essentials **$22** (cloud only, up to 5 users), Professional **$38** (FAQ says $39), Enterprise **$78**.

### Gotchas

- trcli needs Python in a Node pipeline; the official support article for Playwright returned 403 to the fetch tool, so the exact official Playwright example is **UNVERIFIED** (the README confirms the approach).
- `-y` auto-creates cases and can create duplicates; README recommends `-n` when matching by case ID.
- With Playwright retries and multiple projects, the same case ID appears several times in one XML; decide which result wins (junit `includeProjectInTestName` helps).
- 30-day trial: record the TestRail lectures inside one trial window.

### Sources

- https://github.com/gurock/trcli (README), https://pypi.org/project/trcli/
- https://www.testrail.com/pricing/
- https://www.testrail.com/mcp/
- https://support.testrail.com/hc/en-us/articles/12609674354068-Integrating-with-Playwright (403, not read)
- npm READMEs of `playwright-testrail-reporter`, `@zealteam/testrail-reporter`
- https://github.com/uarlouski/testrail-mcp-server

---

## 7. Playwright MCP, Playwright agents and CLI, GitHub MCP, agent rule files

### Verified path

**Playwright MCP**: `@playwright/mcp` **0.0.86** (2026-11-18), Node 20+. Since Playwright 1.62 it is also bundled: `npx playwright mcp`.

```json
{ "mcpServers": { "playwright": { "command": "npx", "args": ["@playwright/mcp@latest"] } } }
```

- Claude Code: `claude mcp add playwright npx @playwright/mcp@latest`
- VS Code: `code --add-mcp '{"name":"playwright","command":"npx","args":["@playwright/mcp@latest"]}'`
- Works from accessibility snapshots, not screenshots. Headed by default; `--headless` to hide.
- Useful flags (README 0.0.86): `--browser`, `--caps` (vision, pdf, devtools; tool groups also opt-in via `--caps=network|storage|config`), `--isolated`, `--storage-state <path>`, `--user-data-dir`, `--extension`, `--cdp-endpoint`, `--device`, `--mobile`, `--save-session`, `--secrets <dotenv>`, `--output-dir`, `--port` (HTTP at `http://localhost:8931/mcp`), `--test-id-attribute`, `--codegen <lang>`, `--no-webmcp`, `--redact-url-params`, `--idle-timeout`.
- **`--save-trace` and `--save-video` are not in the 0.0.86 option list**; only `--save-session` remains. Tracing and video moved to tools/CLI commands.
- Profiles: persistent (default), isolated, or browser extension ("Playwright Extension", Chrome/Edge) that attaches to your logged-in tabs. Source for the extension: `microsoft/playwright` `packages/extension`.
- `browser_run_code_unsafe` runs arbitrary Playwright code; docs call it RCE-equivalent.

**Playwright CLI + skills**: `@playwright/cli` **0.1.25** (binary `playwright-cli`), also `npx playwright cli` (Playwright >= 1.59 per README). The MCP README itself now says coding agents "might benefit from using the CLI+SKILLS instead" because it is more token-efficient.

```bash
npm install -g @playwright/cli@latest
playwright-cli install --skills          # .claude/skills by default; --skills=agents -> .agents/skills; --global
playwright-cli open https://demo.playwright.dev/todomvc/ --headed
playwright-cli snapshot | click e21 | fill e5 "text" | screenshot
playwright-cli tracing-start / tracing-stop ; video-start / video-stop
playwright-cli state-save auth.json ; state-load auth.json
playwright-cli show                      # dashboard of all agent browser sessions
```

Debug a test from an agent: `npx playwright test --debug=cli`, then `pause-at file:line`, `step-over`, `resume`. Config: `.playwright/cli.config.json`. Sessions: `-s=name`, `PLAYWRIGHT_CLI_SESSION`. Also in Playwright itself: `npx playwright init-skills --loop=claude|agents` (verified from 1.66.0 `--help`).

**Test agents (planner / generator / healer)**: docs https://playwright.dev/docs/test-agents .

```bash
npx playwright init-agents --loop=claude     # docs list: vscode, claude, codex, opencode
```

Verified by running `playwright@1.66.0`: `--loop` choices are `claude`, `codex`, `copilot`, `opencode`, `vscode`, `vscode-legacy`; other flags `-c/--config`, `--project`, `--prompts`.

Files generated (verified):

- `--loop=claude`: `.claude/agents/playwright-test-planner.md`, `-generator.md`, `-healer.md`, `.mcp.json`, `specs/README.md`, `seed.spec.ts`. The `.mcp.json` server is `npx playwright run-test-mcp-server` (name `playwright-test`), a different server from `@playwright/mcp`.
- `--loop=vscode` and `--loop=copilot`: `.github/agents/playwright-test-*.agent.md`, `.vscode/mcp.json`, `.github/workflows/copilot-setup-steps.yml`, `specs/README.md`, `seed.spec.ts`.

Docs: planner writes Markdown plans to `specs/`, generator writes tests, healer runs and repairs. VS Code v1.105+ needed. Regenerate agent definitions after each Playwright upgrade.

**GitHub MCP server** (`github/github-mcp-server`): remote `https://api.githubcopilot.com/mcp/` (OAuth or PAT), local image `ghcr.io/github/github-mcp-server` with `GITHUB_PERSONAL_ACCESS_TOKEN`. `--toolsets` / `GITHUB_TOOLSETS` (default: context, repos, issues, pull_requests, users; `actions` is opt-in), `--read-only`.

**GitHub Copilot cloud agent (renamed from "Copilot coding agent")**: docs say the GitHub MCP server and the Playwright MCP server are "enabled by default". More servers: repo Settings > Copilot > MCP servers, JSON with `mcpServers`, each with `type` (`local|stdio|http|sse`) and a `tools` allowlist; secrets must be named `COPILOT_MCP_*`. Environment prep in `.github/workflows/copilot-setup-steps.yml`. The localhost-only restriction of the built-in Playwright server is not on the page I read: **UNVERIFIED**.

**MCP config files per client**

| Client | Project file | Top-level key | Notes |
|---|---|---|---|
| Claude Code | `.mcp.json` (project scope), `~/.claude.json` (local/user) | `mcpServers` | `claude mcp add [--transport http] [--scope project] name -- cmd`; `${VAR}` and `${VAR:-default}` expansion; project servers need approval in interactive sessions |
| VS Code (new Copilot harness) | workspace-root `.mcp.json`, user `~/.copilot/mcp-config.json` | `mcpServers` | Docs: "For new Copilot configurations, use these native destinations, not `.vscode/mcp.json`" |
| VS Code (editor-managed, legacy) | `.vscode/mcp.json` | `servers` | Supports `inputs` (`${input:id}`), `sandboxEnabled`, `dev`. Local harness "is deprecated and will be removed in February 2027" |
| Copilot CLI | `~/.copilot/mcp-config.json` | `mcpServers` | `/mcp add` |
| Cursor / Grok Build | `.cursor/mcp.json` | `mcpServers` | Path not on the page read: **UNVERIFIED** today |
| Codex | `~/.codex/config.toml` | `[mcp_servers.name]` | `codex mcp add` |

**Project rules for agents**

- **AGENTS.md**: open format "stewarded by the Agentic AI Foundation under the Linux Foundation". Nearest file wins; listed tools include Codex, Cursor, VS Code, Copilot coding agent, Gemini CLI, Jules, Zed, Windsurf. Claude Code is not on the agents.md list, but Claude Code docs now say Claude "can also read a repository's `AGENTS.md` files in place of CLAUDE.md".
- **Claude Code**: `./CLAUDE.md` or `./.claude/CLAUDE.md`, `./CLAUDE.local.md` (gitignored), `~/.claude/CLAUDE.md`; `@path` imports (max depth 4); `.claude/rules/*.md` with `paths:` frontmatter; `/init` generates a starter; target under 200 lines per file.
- **Claude Code skills**: `.claude/skills/<name>/SKILL.md` (project) or `~/.claude/skills/...`; frontmatter `name`, `description`, `when_to_use`, `argument-hint`, `disable-model-invocation`, `user-invocable`, `allowed-tools`, `context: fork`, `paths`. Invoked as `/name` or automatically from the description. `.claude/commands/*.md` still work ("Custom commands have been merged into skills"). Follows the Agent Skills open standard (agentskills.io). Keep SKILL.md under 500 lines.
- **GitHub Copilot**: `.github/copilot-instructions.md` (repo-wide); `.github/instructions/NAME.instructions.md` with `applyTo` and optional `excludeAgent` ("code-review" or "cloud-agent"); `AGENTS.md` anywhere (nearest wins) or a single root `CLAUDE.md` / `GEMINI.md`. Custom agents live in `.github/agents/*.agent.md` (what Playwright generates; older name "chat modes"). Prompt files `.github/prompts/*.prompt.md` were not on the pages read: **UNVERIFIED** current status.
- **Cursor**: cursor.com/docs now 308-redirects to **docs.grok.com** ("Grok Build"). Rules unchanged: "Project rules live in `.cursor/rules` as `.mdc` files", frontmatter `description`, `globs`, `alwaysApply`; four types (Always Apply, Apply Intelligently, Apply to Specific Files, Apply Manually); AGENTS.md supported in root and subdirectories; user rules and team rules exist. Legacy `.cursorrules` not mentioned.

### Free vs paid

- Playwright MCP, CLI, test agents, GitHub MCP server: free and open source. You pay for the agent that drives them (Claude Code, Copilot, Codex, Grok Build subscriptions or API usage).
- Copilot cloud agent needs a paid Copilot plan (**UNVERIFIED** which tiers today).

### Gotchas

- The docs site lists four loops; the 1.66.0 binary has six (`copilot`, `vscode-legacy` added). Show `--help` on camera rather than the docs page.
- `init-agents` uses the bundled `run-test-mcp-server`, not `@playwright/mcp`; students mix the two up.
- `@playwright/mcp` is still 0.0.x: flags change (for example `--save-trace` gone). Pin a version in the course repo.
- VS Code changed its MCP file and key (`.mcp.json` + `mcpServers` vs `.vscode/mcp.json` + `servers`); Playwright's generator still writes `.vscode/mcp.json`.
- Product renames to say out loud: Copilot coding agent -> Copilot cloud agent; Cursor -> Grok Build (news reports around 2026-12-01 after the SpaceX/xAI acquisition; treat as recent and still moving).
- Persistent MCP profile can be used by one browser at a time; parallel agents need `--isolated`.
- Claude Code loads project `.mcp.json` servers without a prompt in `claude -p` and SDK sessions.

### Sources

- npm READMEs of `@playwright/mcp` 0.0.86 and `@playwright/cli` 0.1.25; https://github.com/microsoft/playwright-mcp ; https://github.com/microsoft/playwright-cli
- https://playwright.dev/docs/getting-started-mcp , https://playwright.dev/docs/test-agents , https://playwright.dev/docs/release-notes
- Local run of `npx playwright init-agents --help`, `init-skills --help`, `mcp --help` on playwright@1.66.0
- https://github.com/github/github-mcp-server
- https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/extend-coding-agent-with-mcp
- https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions
- https://code.claude.com/docs/en/mcp , https://code.claude.com/docs/en/memory , https://code.claude.com/docs/en/skills
- https://code.visualstudio.com/docs/copilot/customization/mcp-servers , https://code.visualstudio.com/docs/agents/reference/mcp-configuration , https://code.visualstudio.com/docs/copilot/customization/custom-instructions
- https://agents.md/
- https://docs.grok.com/build/agents-window/rules (redirect target of https://cursor.com/docs/context/rules)
- Rename reporting: https://thenewstack.io/spacex-cursor-grok-build/ , https://www.macobserver.com/news/spacex-renames-cursor-to-grok-build-with-a-faster-interface-and-new-ai-coding-tools/

---

## 8. GitHub Actions specifics

### Verified path

**Official workflow from `npm init playwright`** (`.github/workflows/playwright.yml`, per https://playwright.dev/docs/ci-intro):

```yaml
name: Playwright Tests
on:
  push: { branches: [main, master] }
  pull_request: { branches: [main, master] }
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with: { node-version: lts/* }
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test
      - uses: actions/upload-artifact@v5
        if: ${{ !cancelled() }}
        with: { name: playwright-report, path: playwright-report/, retention-days: 30 }
```

(Reassembled from quoted lines; the docs page says: "Note that the workflow does not set a job-level `timeout-minutes`" and recommends `globalTimeout` in the config instead.)

Action versions: Playwright docs use `checkout@v6`, `setup-node@v6`, `upload-artifact@v5`, `download-artifact@v5`. Latest releases on GitHub today: `actions/checkout` v7.0.1, `actions/setup-node` v7.2.0, `actions/upload-artifact` **v7.0.2**, `actions/download-artifact` **v8.0.2**, `actions/cache` v6.1.0. The docs lag the actions by two majors.

**Docker image**: format `mcr.microsoft.com/playwright:vX.Y.Z` or `:vX.Y.Z-<codename>` with `noble` (24.04, default), `jammy` (22.04), `resolute` (26.04). Docs show `v1.64.1-noble`; MCR already has `v1.66.0-noble`. In Actions: `container: { image: mcr.microsoft.com/playwright:v1.66.0-noble, options: --user 1001 }`. Docs: "It is recommended to always pin your Docker image to a specific version". Locally use `--init --ipc=host`. Images ship Node 26 since 1.65. No Alpine.

**Caching browsers**: docs say "Caching browser binaries is not recommended" (restore time is about the same as download).

**Workers**: docs recommend `workers: 1` on CI for stability, more only on powerful self-hosted runners; scale with sharding.

**Sharding + blob + merge** (https://playwright.dev/docs/test-sharding):

```ts
reporter: process.env.CI ? 'blob' : 'html',
```

```yaml
strategy:
  fail-fast: false
  matrix: { shardIndex: [1, 2, 3, 4], shardTotal: [4] }
steps:
  - run: npx playwright test --shard=${{ matrix.shardIndex }}/${{ matrix.shardTotal }}
  - uses: actions/upload-artifact@v5
    if: ${{ !cancelled() }}
    with: { name: blob-report-${{ matrix.shardIndex }}, path: blob-report, retention-days: 1 }
# merge job (needs: test, if: ${{ !cancelled() }})
  - uses: actions/download-artifact@v5
    with: { path: all-blob-reports, pattern: blob-report-*, merge-multiple: true }
  - run: npx playwright merge-reports --reporter html ./all-blob-reports
```

`fullyParallel: true` gives per-test (balanced) shards; otherwise shards are per file.

**`--only-changed`**: docs' fail-fast pattern runs `npx playwright test --only-changed=origin/$GITHUB_BASE_REF` on PRs before the full suite; needs `fetch-depth: 0`. "This is a heuristic and might miss tests".

**`--last-failed`**: "Only re-run the failures"; reads `<outputDir>/.last-run.json`, overridable with `--last-failed-file` (verified in 1.66.0 help). Playwright docs have no CI recipe; for "Re-run failed jobs" you must persist `test-results/.last-run.json` between attempts (artifact or cache). That recipe is a course build, **UNVERIFIED** against a doc.

**`github` reporter**: "automatic failure annotations when running in GitHub actions": `reporter: process.env.CI ? 'github' : 'list'`. Not recommended with a matrix strategy (annotations multiply). Built-in reporters today: `list`, `line`, `dot`, `failures`, `html`, `blob`, `json`, `junit`, `perfetto`, `github`.

**HTML report on GitHub Pages**: Playwright docs do **not** cover GitHub Pages; they show Azure Storage static hosting. GitHub's own Pages workflow: `actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages` (docs show v5/v4/v4; latest v6.0.0/v5.0.0/v5.0.1), permissions `pages: write` and `id-token: write`, environment `github-pages`. Alternative: `peaceiris/actions-gh-pages@v4`. Pages on a private repo needs a paid GitHub plan (**UNVERIFIED** today).

**Runner specs** (GitHub docs, standard hosted runners):

| Label | Public repo | Private repo |
|---|---|---|
| `ubuntu-latest` (24.04; 26.04 label exists) | 4 CPU, 16 GB RAM, 14 GB SSD | 2 CPU, 8 GB RAM, 14 GB SSD |
| `windows-latest` | 4 CPU, 16 GB | 2 CPU, 8 GB |
| `macos-latest` (arm64) | 3 CPU, 7 GB | 3 CPU, 7 GB |
| `ubuntu-slim` | 1 CPU, 5 GB, 15-minute job limit | same |

**Free usage**: public repos on standard runners are free. Private repos: billing page now states the allowance in dollars: Free **$12/month** compute (= 2,000 Linux 2-core minutes at $0.006) and 500 MB artifact storage; Pro and Team $18 (3,000 min); Enterprise Cloud $300 (50,000 min). Rates per minute: Linux 2-core $0.006, Linux 1-core $0.002, Windows 2-core $0.010, macOS $0.062.

### Free vs paid

Free for public repos. Private repos get about 2,000 Linux minutes a month on the Free plan; a 4-shard matrix burns them 4x faster. macOS minutes cost about 10x Linux.

### Gotchas

- Docs are one or two versions behind npm on release week (site says 1.64.1 / 1.65, npm says 1.66.0). Pin the image tag to the exact `@playwright/test` version in `package.json`.
- Since 1.65, a shard with zero tests fails unless `--pass-with-no-tests`.
- Node 20 is unsupported since 1.65; `lts/*` is fine.
- `upload-artifact` v4+ requires unique artifact names per matrix job (hence `blob-report-${{ matrix.shardIndex }}`).
- `github` reporter plus matrix = duplicate annotations; add `github` only in the merge step (`merge-reports --reporter html,github`).
- `microsoft/playwright-github-action` last released 2024-11: do not teach it.
- Private-repo runners have half the cores of public ones; timing demos differ.

### Sources

- https://playwright.dev/docs/ci-intro , https://playwright.dev/docs/ci , https://playwright.dev/docs/docker
- https://playwright.dev/docs/test-sharding , https://playwright.dev/docs/test-reporters , https://playwright.dev/docs/test-cli
- https://docs.github.com/en/actions/reference/runners/github-hosted-runners
- https://docs.github.com/en/billing/concepts/product-billing/github-actions
- https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- GitHub API `releases/latest` for each action; https://mcr.microsoft.com/v2/playwright/tags/list

---

## 9. Other ecosystem tools (current status, one lecture each at most)

Versions are npm `latest` on 2026-12-10. "Docs read" means I fetched the vendor page today; otherwise only the package version is verified.

| Tool | Package and version | Status and path | Free? |
|---|---|---|---|
| Currents.dev | `@currents/playwright` 2.13.0 | Docs read. `currents.config.ts` + `reporter: [currentsReporter()]`, env `CURRENTS_RECORD_KEY`, `CURRENTS_PROJECT_ID`, or `npx pwc --key --project-id`. Wants `trace: "retain-on-failure-and-retries"`, `video`, `screenshot: "on"` | Free trial; pricing **UNVERIFIED** |
| Argos | `@argos-ci/playwright` 8.0.3 | Docs read. Reporter `@argos-ci/playwright/reporter` with `createArgosReporterOptions({ uploadToArgos: !!process.env.CI })`, `argosScreenshot(page, "homepage")`. Tokenless/OIDC on GitHub Actions, else `ARGOS_TOKEN` | Free Hobby plan exists; quota **UNVERIFIED** |
| Chromatic for Playwright | `@chromatic-com/playwright` 1.1.1, `chromatic` 18.19.1 | Docs read. Swap import to `@chromatic-com/playwright`, run tests, then `npx chromatic --playwright -t=<TOKEN>`. Playwright >= 1.38. Archives only from Chromium projects | Free tier exists; quota **UNVERIFIED** |
| Checkly | `checkly` 10.10.0 | Docs read. Playwright Check Suites: `checkly.config.ts` -> `checks.playwrightChecks` with `pwProjects`, `pwTags` or `testCommand`; max 30 min per run. `npx checkly test` / `deploy` (**UNVERIFIED** today) | **Hobby $0**: 1,000 browser/Playwright runs and 10,000 API runs per month, 1 user. A suite is billed 1 run per 30 s. Starter $24, Team $64 |
| Microsoft Playwright Testing -> **Playwright Workspaces** | `@azure/playwright` 1.1.6 (old `@azure/microsoft-playwright-testing` stuck at 1.0.0-beta.9) | **Microsoft Playwright Testing (Preview) was retired 2026-03-08.** Replacement is Playwright Workspaces in Azure App Testing: managed cloud browsers, a remote MCP server for agents, Live View. 7 regions | Free trial: 30 days, 100 browser minutes, 1 workspace; then pay-as-you-go. Needs an Azure subscription |
| ReportPortal | `@reportportal/agent-js-playwright` 5.5.0 | Listed on Playwright's third-party reporters page. Self-hosted server (Docker) | Open source; SaaS is paid (**UNVERIFIED**) |
| Slack | `playwright-slack-report` 1.1.118 | Active (2026-10). Webhooks or bot token, works with merged shard reports. Allure 3 also has an `allure slack` command | Free |
| Accessibility | `@axe-core/playwright` 4.14.1 | `new AxeBuilder({ page }).analyze()`; in Playwright's own accessibility-testing guide (**UNVERIFIED** today) | Free |
| Lighthouse | `lighthouse` 13.8.0; `playwright-lighthouse` 4.0.0 | `playwright-lighthouse` last published **2024-01** (stale). Teach raw `lighthouse` over a CDP port or skip | Free |
| MSW | `msw` **3.0.10** | Major v3 is out; most tutorials are v2. Playwright's own `page.route` covers most needs | Free |
| Testcontainers | `testcontainers` 12.2.2 | Active. Use in `globalSetup` or a worker fixture; needs Docker on the runner (ubuntu-latest has it) | Free |
| Faker | `@faker-js/faker` 10.6.0 | Active | Free |
| Schema validation | `zod` **4.6.7**, `ajv` 8.20.0 | Zod 4 is current (v3 examples need changes) | Free |
| ESLint | `eslint-plugin-playwright` 2.12.2 | Active; flat config | Free |
| BDD | `playwright-bdd` 9.2.1, `@cucumber/cucumber` 13.3.0 | `playwright-bdd` keeps the Playwright runner (fixtures, traces, sharding); raw Cucumber does not | Free |

Third-party reporters listed on playwright.dev today: Allure, Github Actions Reporter, Mail Reporter, ReportPortal, Monocart. (Argos, Currents and Testmo are not on that list.)

Sources: https://docs.currents.dev/getting-started/playwright/you-first-playwright-run , https://argos-ci.com/docs/quickstart/playwright , https://www.chromatic.com/docs/playwright/ , https://www.checklyhq.com/docs/detect/synthetic-monitoring/playwright-checks/overview/ , https://www.checklyhq.com/pricing/ , https://learn.microsoft.com/en-us/azure/app-testing/playwright-workspaces/overview-what-is-microsoft-playwright-workspaces , https://learn.microsoft.com/en-us/azure/app-testing/playwright-workspaces/how-to-try-playwright-workspaces-free , https://mc.merill.net/message/AZ499860 (retirement notice mirror), https://playwright.dev/docs/test-reporters , npm registry.

---

## Summary table

| Tool | Free path exists? | Needs account | Needs paid plan | Recommended lecture depth |
|---|---|---|---|---|
| Allure Report 2 / 3 + GitHub Pages | Yes, fully | No (GitHub only) | No (TestOps is $39/user/mo, optional) | Deep: 3 to 4 lectures (reporter, API, Allure 3 config, Pages + history) |
| Datadog Test Optimization | Trial only | Yes | Yes after trial ($20 to $29 per committer/mo) | Medium: 2 lectures (dd-trace agentless; flaky features + JUnit upload). Say TIA does not support Playwright |
| BrowserStack Automate | Trial (60 to 100 min) or open-source plan | Yes | Yes after trial (from $99/mo) | Medium-deep: 2 to 3 lectures (SDK + yml, Local, mobile + reporting) |
| Sauce Labs | Trial (28 days, 60 min) | Yes | Yes after trial; plan for automation UNVERIFIED | Light: 1 lecture (saucectl, version lag, Selenium Grid route) |
| Jira (annotations + REST reporter) | Yes (Jira Free, 10 users) | Yes | No | Medium: 2 lectures (annotations/tags; custom bug reporter) |
| Xray / Zephyr | Trial only | Yes (Jira + app) | Yes | Light: 1 lecture, JUnit import demo |
| Atlassian MCP | Yes with Jira Free (plan limits UNVERIFIED) | Yes | Agent subscription | Light-medium: 1 lecture in the agents section |
| TestRail (trcli) | 30-day trial only | Yes | Yes ($22 to $78 per user/mo) | Light-medium: 1 to 2 lectures (trcli + case IDs; MCP beta mention) |
| Playwright MCP / CLI + skills / test agents | Yes (tools are free) | No | Agent subscription (Claude Code, Copilot...) | Deep: a full section (5+ lectures) |
| GitHub MCP + Copilot cloud agent | MCP server free | GitHub | Copilot plan for the agent | Light-medium: 1 to 2 lectures |
| Agent rule files (AGENTS.md, CLAUDE.md, skills, Copilot instructions, Cursor/Grok Build rules) | Yes | No | No | Medium: 2 lectures |
| GitHub Actions (workflow, Docker, sharding, Pages) | Yes (public repos free; private about 2,000 min) | GitHub | No | Deep: a full section (5 to 6 lectures) |
| Checkly Playwright Check Suites | Yes (Hobby $0, 1,000 runs/mo) | Yes | No | Light: 1 lecture |
| Playwright Workspaces (Azure) | Trial (30 days, 100 min) | Azure subscription | Pay-as-you-go after | Light: mention + short demo |
| Currents / Argos / Chromatic | Trial or free tier (quotas UNVERIFIED) | Yes | Depends on volume | Light: 1 comparison lecture |
| axe-core, Faker, Zod/ajv, ESLint plugin, playwright-bdd, MSW, Testcontainers, Slack reporter, ReportPortal | Yes | No | No | Light: short lectures or one "toolbox" section |

## Surprises and blockers

1. Playwright **1.66.0 shipped today**; docs still show 1.64.1 / 1.65. BrowserStack tops out at 1.65, Sauce at 1.63.0.
2. **Microsoft Playwright Testing was retired 2026-03-08**; the replacement is Playwright Workspaces (Azure App Testing), package `@azure/playwright`.
3. **Cursor docs redirect to docs.grok.com ("Grok Build")**; `.cursor/rules/*.mdc` still applies.
4. **Copilot coding agent is now "Copilot cloud agent"**; VS Code's MCP file moved to `.mcp.json` / `mcpServers`, with `.vscode/mcp.json` on a legacy harness removed February 2027.
5. Playwright MCP README now steers coding agents to **Playwright CLI + skills**; MCP and CLI are bundled in Playwright (`npx playwright mcp`, `npx playwright cli`, `init-skills`). `--save-trace` is gone from MCP options.
6. `init-agents` has a `copilot` loop not in the docs, and writes `.github/agents/*.agent.md` (not chat modes).
7. Datadog **Test Impact Analysis does not support Playwright**, and there is no free tier.
8. Allure 3 on GitHub Pages **does not keep history** in the official recipe; Allure 3 needs Node >= 22.18; `allure-playwright` needs Playwright >= 1.62.
9. TestRail has an **official MCP in open beta**; trcli is Python, not npm.
10. Paid-only after trial: Datadog, BrowserStack, Sauce Labs, TestRail, Xray, Zephyr. Trials are short (60 minutes on BrowserStack/Sauce, 30 days on TestRail): plan recording windows.
11. GitHub now states Actions free usage in dollars ($12/month on Free = 2,000 Linux minutes).
12. Atlassian MCP endpoint is now `/v2/mcp`; v1 tools retire 2027-03-01.
13. Staleness: `playwright-lighthouse` (2024), `playwright-zephyr` (2025-01), `microsoft/playwright-github-action` (2024). MSW is at v3 and Zod at v4.
