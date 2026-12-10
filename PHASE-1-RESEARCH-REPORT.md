# Phase 1 research report: Playwright course

Date: 2026-12-10. This report summarises four research files in `research/`. Each file carries its own source URLs
and a list of what could not be verified. Nothing here is from memory.

| File | What it holds |
|---|---|
| [research/01-playwright-docs.md](research/01-playwright-docs.md) | Every official docs page (129 read in full), release notes 1.54 to 1.66, API class list, MCP, CLI, test agents |
| [research/02-udemy-competitors.md](research/02-udemy-competitors.md) | 11 competing Udemy courses with section lists, numbers and reviewer complaints |
| [research/03-demo-app.md](research/03-demo-app.md) | Demo app options, free hosting tiers, recommendation, feature checklist |
| [research/04-integrations.md](research/04-integrations.md) | Verified paths for Allure, Datadog, BrowserStack, Sauce Labs, Jira, TestRail, MCP, GitHub Actions and others |

## 1. Playwright today

- **Version.** npm `latest` is **1.66.0**, released 2026-12-10. The docs site still documented 1.65 that day and some
  CI and Docker snippets pin `v1.64.1`. I confirmed the version on the npm registry and spot-checked five features on
  https://playwright.dev/docs/release-notes. The course targets 1.66; the 1.66 items must be re-read on playwright.dev
  before scripting, because they currently come from the GitHub release notes only.
- **Runtime.** Node.js 22, 24 or 26.
- **Docs read.** All 74 `/docs` pages, 32 `/mcp` pages and 23 `/agent-cli` pages in full; the 74 API class pages were
  indexed for member names and deprecation labels. No page failed to load.

### Feature areas (each has a section in the inventory and a home in the outline)

Getting started and tools: installation, writing tests, codegen, running and debugging, UI mode, trace viewer,
VS Code extension, Inspector.
Test runner: configuration, `use` options, annotations and tags, CLI, emulation, fixtures, global setup and project
dependencies, parallelism and test locks, parameterisation, projects, reporters, retries, sharding, timeouts,
TypeScript, web server.
Assertions: web-first assertions, soft, poll, `toPass`, custom matchers, visual comparisons, aria snapshots.
Guides: accessibility, actionability, API testing, authentication, clock, dialogs, downloads, evaluating JavaScript,
events, extensibility, frames, handles, browser contexts, input, locators, other locators, mock APIs, mock browser
APIs, navigations, network, pages, page objects, screenshots, videos, touch events, service workers, Chrome
extensions, WebView2, component testing, browsers, CI, Docker, Selenium Grid, library mode, migration guides.
AI: Playwright MCP, `playwright-cli` with skills, test agents (planner, generator, healer).

### What changed recently (and what older courses get wrong)

1. **Test locks** (1.63 to 1.65) replace serial mode for shared resources; the docs call serial mode "not recommended".
2. **Page objects with field initialisers break** since 1.65 (`useDefineForClassFields` is honoured). Locators go in
   the constructor. Most existing courses and blog posts show the pattern that now throws.
3. **Retries:** `retryStrategy` (`immediate`, `isolated`; `deferred` and conditional rules in 1.66).
4. **Component testing** moved to a stories model in 1.62; the `experimental-ct-*` packages are frozen or removed.
5. **Locators:** `locator.within()`, `locator.visible()`, `locateOnlyVisible`, a sixth actionability check ("not inert").
6. **Snapshots:** `--update-snapshots` has five modes and bare `-u` means `changed`; WebP baselines; aria snapshots on `page`.
7. **Runner:** `--shuffle`, project `default: false`, `--add-reporter`, `failures` and `perfetto` reporters,
   `onlyFailures`, Bun support.
8. **Auth and storage:** passkeys (`browserContext.credentials`), `page.localStorage`, storage state with IndexedDB.
9. **Trace and video** share seven modes; `page.screencast`; `tracing.startHar()`.
10. **Agents:** the docs now point coding agents at `playwright-cli` plus skills rather than MCP; test agents are
    created with `npx playwright init-agents --loop=...` and regenerated after each upgrade.
11. **CI advice from the docs:** do not cache browser binaries; set `globalTimeout`; `workers: 1` on small CI runners,
    shard for more.
12. **Removed or deprecated but still taught elsewhere:** `page.accessibility`, `page.$`, `page.type`/`locator.type`,
    `page.waitForTimeout`, `page.waitForNavigation`, `_react`/`_vue` selectors, `ElementHandle` (discouraged).

Open items: `--run-agents` / `page.perform` appear only in the CLI options table; the test-agents page does not say
where each client's definition files are written (the integrations research found this from the 1.66 CLI itself:
`.claude/agents/*.md` or `.github/agents/*.agent.md`). Both are marked for re-checking.

## 2. Udemy competition

Full table and section lists are in the competitors file. In short:

| Course | Students | Ratings | Score | Length |
|---|---|---|---|---|
| Rahul Shetty: Playwright JS/TS from Scratch & Framework | 199,378 | 37,802 | 4.6 | 27.5 h, 153 lectures |
| Artem Bondar: From Zero to Hero | 73,349 | 14,740 | 4.7 | 12 h, 76 lectures |
| Pavan Kumar: Playwright with TypeScript (Web & API) | 36,369 | 6,113 | 4.6 | 93.5 h, 61 live-class recordings |
| Kaniel Outis: Automation Testing 2026 | 16,668 | 2,762 | 4.3 | 14 h, 176 lectures |
| Valentin Despa: E2E with AI for Beginners | 14,674 | 1,863 | 4.5 | 11 h, 120 lectures |
| Dilpreet Johal: TypeScript 2026 (UI + API) | 12,867 | 1,991 | 4.6 | 7.5 h, 81 lectures |
| Cope Automation: E2E, MCP & AI Agents | 7,477 | 804 | 4.5 | 22.5 h, 189 lectures |
| Artem Bondar: API Testing Mastery | 6,946 | 931 | 4.6 | 10.5 h, 64 lectures |

**Reviewer complaints (quoted in the file):** outdated APIs (`page.$`, `page.type`), bad practices taught (`.first()` to
dodge strictness, `var`), code typed without the why ("use of use() was not explained"), stretched live recordings,
repo that does not match the videos, "UI + API" titles with little API, shallow CI.

**Gaps we fill** (judged from section titles and durations; we have not watched their lectures):

- No course has a section on how Playwright executes a UI test and an API test, component by component.
- CI gets 18 to 80 minutes in most; none has a section on sharding with merged reports, or fixing red builds from traces.
- Trace viewer and debugging get 18 to 40 minutes.
- Frameworks stop at page objects; fixtures get little time.
- No section names Datadog, BrowserStack, Sauce Labs or TestRail.
- AI is covered by several, but rule files and guardrails get 12 minutes in the one course that names them.
- Playwright interview questions: none (one course has JavaScript interview questions).
- Newer features (locks, aria snapshots, clock, `--only-changed`, `--last-failed`, WebSocket mocking) are not visible in any section title.

Limit: Udemy's review endpoint gave only 1 to 5 low-star reviews per course, so the complaint list is real but small.

## 3. Demo application

**Recommendation: build our own app (working name Orderly), local-first.** Details and the comparison table are in
the demo-app file.

- One Node process on one port: REST API with an OpenAPI document, a small GraphQL endpoint, WebSocket and SSE,
  SQLite, cookie session for the UI and bearer token for the API, three roles, a reset endpoint, and one page per
  Playwright topic (about 30 pages or widgets; checklist in section 7 of the file).
- **Isolation:** each student runs it with `npm start` or Docker, so nobody shares data. CI starts it through
  Playwright's `webServer`. Sign-up creates a separate workspace, so a hosted copy is also isolated.
- **Cost:** zero for local and CI (GitHub Actions is free for public repositories). An optional hosted copy can run
  on Cloudflare Workers Free (100,000 requests a day, hard stop instead of a bill); the researcher estimates that
  covers only 50 to 100 full suite runs a day, so it is for browsing and one deployment lecture, not for every
  student's runs. GitHub Codespaces is the no-install fallback.
- **Extra targets for single lectures:** `demo.playwright.dev/todomvc` (first test), `saucelabs/the-internet` run
  locally (sites you do not own), the GitHub REST API (as the Playwright docs use).

Why not an existing app:

| Candidate | Why it lost |
|---|---|
| Toolshop (practice-software-testing) | Best feature fit, but its licence changed on 2026-03-27 to non-commercial without written permission. An email to the owner could reopen it. |
| Cypress Real World App | MIT, but Cypress-branded, no OpenAPI or bearer tokens, and no upload, download, iframes, popups, drag and drop, i18n or WebSocket. |
| saucelabs/the-internet | Wide set of widgets, but separate toy pages with no business domain, roles or API. Kept as a supplement. |
| Hosted practice sites | Shared data, and several demos returned 403 or 503 on the day of the check. |

Ruled-out hosts: Vercel Hobby (non-commercial terms), Render free (sleeps, free database expires), Deno Deploy (its
pricing page announces a sunset in April 2027).
Not verified: Cloudflare's terms on commercial use of the free plan. Build effort is an estimate of 1 to 2 weeks.

## 4. Integrations

| Tool | Free path | Paid plan needed | Planned depth |
|---|---|---|---|
| Allure Report 2 and 3, published to GitHub Pages | Yes | No | Full section |
| Datadog Test Optimization | Trial only | Yes, about $20 to $29 per committer a month | Short section, recorded inside a trial |
| BrowserStack Automate | Trial (60 to 100 minutes) or the open-source plan | Yes, from $99 a month | Section |
| Sauce Labs | 28-day trial, 60 minutes | Yes | Short section |
| Jira (annotations plus a REST reporter) | Yes, Jira Free | No | Lectures |
| Xray / Zephyr | Trial only | Yes | One lecture |
| TestRail (`trcli`) | 30-day trial | Yes, $22 to $78 per user a month | Lectures |
| Playwright MCP, CLI with skills, test agents | Yes | Only the AI agent's own subscription | Full part |
| GitHub MCP, Atlassian MCP, agent rule files | Yes | Copilot plan for the cloud agent | Section |
| GitHub Actions | Yes (public repositories free) | No | Full part |

Things to know before we commit:

- **Version lag on cloud grids.** BrowserStack supports Playwright up to 1.65 and Sauce Labs up to 1.63.0, while we
  target 1.66. The cloud lectures will pin the highest supported version and say so.
- **Sauce Labs runs tests inside its own virtual machine** through `saucectl`; it is not a remote browser connection.
- **Datadog has no free tier**, and its Test Impact Analysis does not support Playwright.
- **Allure 3** needs Node 22.18 or later, and the official GitHub Pages recipe keeps no history.
- **TestRail's `trcli` is a Python tool.** An official TestRail MCP is in open beta.
- **Microsoft Playwright Testing was retired on 2026-03-08**; Playwright Workspaces on Azure replaces it.
- **Renames:** Copilot coding agent is now "Copilot cloud agent"; Cursor's docs now sit under "Grok Build".
- **Do not teach:** `playwright-lighthouse`, `playwright-zephyr`, `microsoft/playwright-github-action` (stale).
- **Trials are short.** Datadog, BrowserStack, Sauce Labs, TestRail, Xray and Zephyr lectures have to be recorded
  inside trial windows, or on paid plans you approve. Accounts are yours to create.

Still unverified: Datadog's trial length, exact BrowserStack trial minutes, Xray and Zephyr prices, which Sauce plan
includes automation, the exact Jira v3 issue body, Percy commands.

## 5. CourseSmith style check

`get_creative_options` confirms the requested look is available: the mixed-media format with lanes `sketch`
(sketchboard), `motioncraft` and `mathmotion`. One caution from CourseSmith's own field description: the `mathmotion`
lane "is silently dropped for non-STEM subjects", so the first test film must confirm that MathMotion scenes really
appear for this course. Voice: ElevenLabs Tej_voice (`eleven-HRs5R8FwJBHvsw52nKMv`).

## 6. Decisions I need from you

1. **Demo app:** build Orderly ourselves (recommended), or ask Toolshop's owner for commercial permission?
2. **Size:** the outline ([OUTLINE.md](OUTLINE.md)) is 402 lectures and about 39 hours. Keep that, or cut to a leaner 300 or so?
3. **Paid tools:** are you willing to open trials (or paid plans) for Datadog, BrowserStack, Sauce Labs and TestRail
   when we reach recording? Without them those sections can only be taught from the docs, which breaks the
   "real runs only" rule, so I would drop or shrink them instead.
4. **Playwright version:** target 1.66 and re-verify the 1.66-only features once playwright.dev catches up (recommended)?
5. **Course title:** three options are at the end of the competitors file.
