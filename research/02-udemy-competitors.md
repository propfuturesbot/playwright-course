# Udemy Playwright courses: what exists and what is missing

Checked 2026-12-10 in a signed-in Chrome session.
Sources: the Udemy search page `https://www.udemy.com/courses/search/?q=playwright&sort=most-reviewed`
(first page, 33 results of about 103 pages) and, per course, Udemy's own public endpoints
`/api-2.0/courses/<slug>/` (students, ratings, length, dates) and
`/api-2.0/course-landing-components/<id>/me/?components=curriculum_context` (section titles, lecture counts, durations).

Limit of this check: Udemy's review endpoint returned only a handful of low-star reviews per course
(1 to 5 each). The complaints below are real quotes, but the sample is small. A deeper read of reviews
needs the course pages opened one by one.

## The TypeScript/JavaScript courses that matter

| # | Course | Instructor | Students | Ratings | Score | Length | Lectures | Updated |
|---|---|---|---|---|---|---|---|---|
| 1 | Playwright JS/TS Automation Testing from Scratch & Framework | Rahul Shetty Academy | 199,378 | 37,802 | 4.6 | 27.5 h | 153 | 2026-12-06 |
| 2 | Playwright: Web Automation Testing From Zero to Hero | Artem Bondar | 73,349 | 14,740 | 4.7 | 12 h | 76 | 2026-11-01 |
| 3 | Learn Playwright with TypeScript (Web & API Testing) | Pavan Kumar | 36,369 | 6,113 | 4.6 | 93.5 h | 61 | 2026-10-02 |
| 4 | Playwright Automation Testing 2026: TypeScript, AI & MCP | Kaniel Outis | 16,668 | 2,762 | 4.3 | 14 h | 176 | 2026-10-26 |
| 5 | Playwright Automation with TypeScript 2026 (UI + API) | Dilpreet Johal | 12,867 | 1,991 | 4.6 | 7.5 h | 81 | 2026-12-08 |
| 6 | Playwright E2E Test Automation with AI for Beginners | Valentin Despa, Alex Dan | 14,674 | 1,863 | 4.5 | 11 h | 120 | 2026-10-15 |
| 7 | Playwright API Testing Mastery with TypeScript | Artem Bondar | 6,946 | 931 | 4.6 | 10.5 h | 64 | 2026-08-09 |
| 8 | Playwright E2E Automation With TypeScript, MCP & AI Agents | Cope Automation | 7,477 | 804 | 4.5 | 22.5 h | 189 | 2026-10-29 |
| 9 | Playwright AI Testing: Claude Code, MCP, CLI & Test Agents | (Udemy's "top pick") | 144 | 31 | 4.6 | 4 h | 62 | 2026-12-03 |
| 10 | Playwright TypeScript: Production Framework + GitLab CI/CD | Ojasvi Malik | 11 | 0 | n/a | 6 h | 123 | 2026-11-30 |
| 11 | Playwright + Codex + Git+JIRA: E2E Agentic Test Automation | Suresh Parimi | 10 | 0 | n/a | 6.5 h | 76 | 2026-12-09 |

Prices: all sit at $9.99 to $14.99 on sale; list prices $19.99 to $99.99.

Also on the first page, not direct competitors: Python, Java and C# Playwright courses; general "Gen AI for testing"
courses (Rahul Shetty 25,242 ratings; Karthik KK 4,237; Firstlink 5,258; Alex Dan 1,088);
"AI Accessibility Testing: Playwright, axe-core & Claude Code" (new, 2 ratings);
two interview-question practice-test products (100 and 504 questions, no video).

## Their section lists (from Udemy, verbatim titles)

**1. Rahul Shetty, 27.5 h.** Intro (30m) · JS/TS fundamentals pointer · Core concepts (58m) · Basic methods (1h04) ·
UI components: dropdowns, radio, child windows (54m) · E2E practice (1h23) · getBy locators and test runner (1h24) ·
Inspector, trace viewer, codegen (28m, 3 lectures) · Dialogs, frames, events (28m) · API testing and web+API mix (1h16) ·
Fixtures and network intercept (1h42) · Visual testing (15m, 2 lectures) · Excel utils, upload/download (1h22) ·
Page objects and data-driven (1h06) · Projects and config (27m, 4 lectures) · Retries, serial/parallel, tags (1h04) ·
HTML and Allure reporting, Jenkins (30m, 4 lectures) · TypeScript refactor (1h08) · Cucumber (1h37) ·
Azure cloud parallel hosting and GitHub Actions (2h12) · Agents and MCP with Copilot (1h19) · Playwright CLI with Claude Code (31m) ·
JavaScript interview questions (2h51) · JavaScript appendix (2h55).

**2. Artem Bondar, 12 h.** Preparation · JavaScript fundamentals (1h38) · Hands-on overview (48m) ·
Interaction with web elements (2h13) · UI components (2h10) · Page Object Model (1h33) · Working with APIs (1h45) · Advanced (1h48, 14 lectures).

**3. Pavan Kumar, 93.5 h in 61 lectures** (recorded live classes, about 90 minutes each). TypeScript (20h25) ·
Playwright web (31h37) · Advanced features (13h24) · MCP and test agents (2h40, 2 lectures) · API testing (9h23) ·
Accessibility, visual, database (4h45) · AI-powered framework, e-commerce project (6h54) · Docker and Jenkins (3h11).

**4. Kaniel Outis, 14 h.** Core (1h19) · Banking app project (1h21) · POM and architecture (1h25) · Visual regression (31m) ·
REST API intro (44m) · Claude Code (1h01) · MCP editors (47m) · AI for API testing (23m) · CI/CD (20m, 5 lectures) ·
Performance and reliability (1h22) · BDD (1h07) · Acceptance testing (40m) · Web scraping (34m) · Mocha/Jest (26m) · HTML and JS for testers (1h51).

**5. Dilpreet Johal, 7.5 h.** Setup · Write tests · Locators (1h12) · Assertions (16m) · Upload · Waits · Debugging (40m) ·
POM (54m) · Framework optimization (31m) · Authentication (50m) · Parallel and cross-browser (18m) · Reporting (14m) ·
GitHub Actions (18m) · API (43m).

**6. Valentin Despa and Alex Dan, 11 h.** Intro (50m) · Locators (55m + 26m) · Interacting (1h12) · Organizing tests (49m) ·
Real-world workflows (1h30) · Copilot and Playwright MCP (47m) · API testing (34m) · Jenkins, GitLab, GitHub Actions (1h04) ·
Debug tools (18m) · JS/TS quick start (2h23).

**7. Artem Bondar API course, 10.5 h.** JS/TS (1h35) · API basics (1h46) · Building a framework (3h18) ·
Schema validation (1h00) · Test management (56m) · Copilot (1h39).

**8. Cope Automation, 22.5 h.** JS/TS fundamentals (6h03, 57 lectures) · Setup, Git · Core concepts (24m) · Codegen (36m) ·
Locator strategy (20m, 2 lectures) · Web elements (1h21) · Debugging (21m) · Allure (19m) · Capabilities (1h05 + 2h06) ·
Data handling, CSV (1h53) · Logger · Framework (1h08) · API (54m) · Copilot and MCP (31m) · DevOps and CI (1h23) · Test agents (46m).

**9. Claude Code, MCP, CLI & Test Agents, 4 h.** Setup · UI basics · Playwright basics (48m) · Claude Code basics (34m) ·
Playwright MCP with Claude Code (40m) · Subagents and planner/generator/healer (26m) · Playwright CLI and skills (26m) ·
Agent kit (25m) · Rules and guardrails (12m).

**10. Ojasvi Malik, 6 h in 123 lectures** (about 3 minutes each). The closest in shape to what we plan: TypeScript for test
engineers, config, locator strategy, custom fixtures, page and component objects, auth, test data, hybrid UI+API,
visual and accessibility, parallelism and flakiness, reporting, GitLab CI/CD, AI in a framework, maintenance, capstone.
But 6 hours total and GitLab only.

**11. Suresh Parimi, 6.5 h.** Codex-based "agentic QA factory": Jira ticket to requirements to specs, framework, generator, CI quality gates.

## What reviewers complain about (real quotes, low-star reviews)

- Outdated: "several topics are no longer aligned with the current Playwright documentation ... page.$ is still being used ...
  page.type() is still being used" (course 4, 2026-06). "A lot of things don't work exactly as described in the tutorial anymore" (course 5, 2026-07).
- Bad practices taught: "Uses .first() to bypass strict mode instead of scoping locators properly ... Teaches var instead of let/const ... lack of exercises" (course 2, 2026-10).
- Code typed without the why: "He is just typing in different code without explaining the fundamentals or the framework of how playwright works" (course 6, 2026-11).
  "use of use() was not explained ... ended up mugging the code instead understanding the logic" (course 7, 2026-02).
- Stretched: "Unnecessarily stretched for all simple things since these are recordings of live sessions" (course 3, 2026-11).
  "this course should have been no more than 15hrs" (course 1, 2026-12).
- Repo does not match the videos: "I have downloaded repository and it is completely different than what on training videos ... tests from repo are not passing" (course 5, 2024-12).
- Title promises more than delivered: "The Course title says UI+API but nothing much explained on API" (course 5, 2025-05).
- CI is shallow: "Continuous Integration, there was no explanation saying how Jenkins triggers the execution when new commits happens" (course 8, 2026-03).
- Not for real beginners, or disorganised (courses 5, 6, 8).
- Padding off-topic sections (course 4: "later few sections are not required").

## Gaps our course fills

Judged from section titles and durations only (we have not watched the lectures), so "absent" means "no section or lecture-block
is named for it". Each gap is tied to a real docs feature; see `01-playwright-docs.md`.

| Gap | Evidence | What we do |
|---|---|---|
| Architecture of a test run | No course has a section on how the runner, workers, the browser server, contexts and the protocol fit together, or how an API test differs from a UI test at execution time. Review: "without explaining ... how playwright works". | A full architecture part, UI path and API path, every component, with traced real runs. |
| CI depth | CI gets 18 to 80 minutes in most courses; course 1 has 2h12 but mixed with Azure hosting. No section named for sharding, blob reports and merge, re-running only failed tests, or reading a CI trace. | A CI part: workflow anatomy, containers, sharding with merged reports, parallelism tuning, flaky-test policy, trace-driven fixing of real red builds. |
| Trace viewer and debugging | 18 to 40 minutes, usually combined with codegen. | Its own section, plus a "fix ten real failures from their traces" lab. |
| Framework layers | "POM" sections of 1 to 1.5 hours; fixtures 0.5 to 1.7 hours. Course 10 has the right list but 6 hours total. | Layered framework: config, API clients, page and component objects, flows, fixtures, data builders, custom matchers, reporters, lint rules. |
| API testing depth | 34 to 105 minutes inside the UI courses; course 5 reviewed as "nothing much explained on API". Only Bondar's separate course goes deep. | A full API part in the same framework: request contexts, auth, schema validation, hybrid UI+API, mocking, HAR, contract checks. |
| Reporting and observability | Allure is 19 to 30 minutes where present. No section names Datadog, or any test-analytics product. | Allure in depth, Datadog Test Optimization, custom reporters, Slack. |
| Cloud grids | Course 1 uses Azure. No section names BrowserStack or Sauce Labs. | Both, with real runs and the honest limits of each. |
| Test management | No section names Jira (except course 11, agent-first), TestRail or Xray. | Jira and TestRail integrations with real result uploads. |
| AI with rules | Several courses cover MCP and agents (26 to 160 minutes). Only courses 9 and 11 mention rules/guardrails (12 minutes in course 9). | A whole part: AGENTS.md / CLAUDE.md / skills that encode the framework's rules, review gates, agent-written tests held to the same CI. |
| Interview preparation | Course 1 has JavaScript interview questions (2h51), not Playwright ones. Others have none. | Interview questions after every lecture, a short "interview corner" lecture per section, and a final question bank. |
| Newer Playwright features | Not visible in any section title: aria snapshots, clock API, `--only-changed`, `--last-failed`, component testing, WebSocket mocking. | One lecture or more for each, checked against the current docs. |
| Demo app | Public practice sites (shared data, they change or vanish: "the first video is outdated ... updated website"). | Our own app, run locally or hosted per student, versioned with the course. |
| Repo matches videos | Review above. | Every on-screen code file is a repo file that runs in CI; a nightly job runs all lesson code on the latest Playwright. |
| Padding | 3 to 20 hours of JS/TS basics inside the course. | TypeScript is a short, skippable section aimed only at what tests need. |

## Positioning

The market leader is 27.5 hours and sells on breadth plus brand. The second is 12 hours and sells on clarity.
Nobody sells "the deep one": architecture, CI and debugging at production depth, a layered framework,
real integrations, AI under rules, interview-ready. That is the slot.

Working title options (to decide later):

1. Playwright Masterclass: UI and API Test Automation with TypeScript, Zero to Expert
2. Playwright Deep Dive: Enterprise Framework, CI/CD at Scale, AI Agents (TypeScript)
3. Playwright with TypeScript: The Complete Engineer's Course (UI, API, Framework, CI, AI)
