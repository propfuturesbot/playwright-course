# Playwright Test Automation: Basics to Mastery: course outline

Status: draft for the owner's approval, 2026-12-10. Nothing has been created in CourseSmith, GitHub or AWS.
Research behind it: [PHASE-1-RESEARCH-REPORT.md](PHASE-1-RESEARCH-REPORT.md). Format and rules every lecture follows:
[outline/BRIEF.md](outline/BRIEF.md) and [docs/CODE-ON-SCREEN-RULES.md](docs/CODE-ON-SCREEN-RULES.md).

## At a glance

- **402 lectures, about 39 hours of video**, 54 sections in 11 parts. TypeScript only. Playwright 1.66.
- 281 demo lectures (browser + IDE + real run), 60 concept lectures, 61 interview lectures.
- Every lecture has: goal, why, a real example, one analogy, the demo, 2 or 3 interview questions, and 1 or 2
  sketchboard images. Every section ends with an "Interview corner" lecture.
- 122 lectures also carry a 3D scene (Three.js) for architecture and flow concepts; plan in
  [course/production/THREEJS-PLAN.md](course/production/THREEJS-PLAN.md).
- 183 lectures carry a `VERIFY:` line: something that must be checked against the docs, the built app or a real run
  before that lecture is scripted. Most exist because the app is not built yet, because 1.66 features are not on
  playwright.dev yet, or because a paid tool has to be run for real.

## Parts and sections

| Part | # | Section | Lectures | Minutes | File |
|---|---|---|---|---|---|
| 1 Foundations | 1 | Welcome, and the finished framework in 15 minutes | 6 | 27 | [part-01](outline/part-01-foundations.md) |
| | 2 | Web and test automation from zero | 7 | 38 | |
| | 3 | Setup on Mac and Windows | 6 | 34 | |
| | 4 | Just enough TypeScript for tests (skippable) | 9 | 51 | |
| | 5 | Meet Orderly, the app we test | 4 | 22 | |
| | 6 | Your first tests | 8 | 50 | |
| 2 Core UI automation | 7 | Locators | 12 | 70 | [part-02](outline/part-02-core-ui.md) |
| | 8 | Actions | 10 | 60 | |
| | 9 | Auto-waiting and actionability | 6 | 35 | |
| | 10 | Assertions | 10 | 56 | |
| | 11 | Pages, frames, tabs, dialogs, downloads and events | 9 | 53 | |
| | 12 | The tools: codegen, UI mode, Inspector, VS Code | 6 | 35 | |
| 3 The test runner | 13 | Configuration | 7 | 38 | [part-03](outline/part-03-test-runner.md) |
| | 14 | Organising tests: hooks, annotations, tags, steps | 7 | 39 | |
| | 15 | Fixtures | 10 | 56 | |
| | 16 | Projects, browsers and emulation | 8 | 45 | |
| | 17 | Isolation, parallelism and locks | 7 | 38 | |
| | 18 | Timeouts, retries and flaky tests | 8 | 44 | |
| | 19 | Data-driven tests | 5 | 25 | |
| | 20 | Authentication | 8 | 46 | |
| 4 Network and advanced browser features | 21 | Network: watch, mock, modify, record | 10 | 58 | [part-04](outline/part-04-network-advanced-api.md) |
| | 22 | Time, browser APIs and page scripts | 6 | 34 | |
| | 23 | Visual testing and aria snapshots | 8 | 48 | |
| | 24 | Accessibility testing | 4 | 22 | |
| | 25 | Advanced browser features | 8 | 47 | |
| 5 API testing | 26 | APIs and HTTP from zero | 5 | 28 | (same file) |
| | 27 | APIRequestContext in depth | 9 | 52 | |
| | 28 | Serious API testing | 8 | 48 | |
| | 29 | UI and API together | 6 | 35 | |
| 6 Architecture and debugging | 30 | How Playwright really works | 12 | 74 | [part-06](outline/part-06-architecture-framework.md) |
| | 31 | Debugging and the trace viewer | 9 | 54 | |
| 7 The enterprise framework | 32 | Framework design | 7 | 40 | (same file) |
| | 33 | Building the framework layer by layer | 15 | 88 | |
| | 34 | Automating the Orderly suite | 9 | 56 | |
| | 35 | Guardrails | 6 | 32 | |
| 8 CI/CD at scale | 36 | GitHub Actions from zero | 9 | 52 | [part-08](outline/part-08-ci-reporting-integrations.md) |
| | 37 | Sharding and parallel runs at scale | 8 | 48 | |
| | 38 | Red builds: finding and fixing failures | 9 | 59 | |
| | 39 | Docker and other CI systems | 5 | 30 | |
| 9 Reporting, observability and cloud grids | 40 | Reporters | 6 | 35 | (same file) |
| | 41 | Allure reports | 7 | 41 | |
| | 42 | Datadog Test Optimization | 5 | 29 | |
| | 43 | BrowserStack | 6 | 35 | |
| | 44 | Sauce Labs | 5 | 29 | |
| | 45 | Jira and TestRail | 8 | 48 | |
| 10 AI for framework and test code | 46 | AI basics for test engineers | 4 | 22 | [part-10](outline/part-10-ai-capstone-interview.md) |
| | 47 | Playwright MCP | 8 | 46 | |
| | 48 | Playwright CLI and skills | 6 | 33 | |
| | 49 | Test agents: planner, generator, healer | 7 | 40 | |
| | 50 | Teaching the AI your framework | 9 | 57 | |
| | 51 | AI writes framework and test code, under guardrails | 8 | 50 | |
| | 52 | Agents with Jira and GitHub | 4 | 23 | |
| 11 Capstone and interview preparation | 53 | Capstone | 5 | 29 | (same file) |
| | 54 | Interview preparation | 8 | 56 | |
| **Total** | | | **402** | **2,340 (39 h)** | |

## How the owner's requirements map to the outline

| Requirement | Where |
|---|---|
| Every Playwright feature, from the real docs | Parts 2 to 5; each lecture's `Docs:` line names its page. Inventory: `research/01-playwright-docs.md` |
| UI and API testing | Parts 2 to 4 (UI), Part 5 (API), section 29 (both together) |
| Deep architecture: how UI and API tests execute, every component | Section 30 (12 lectures), incl. "follow the request" for one click and one API call from captured real logs |
| Enterprise framework with separated layers and reuse | Part 7 (37 lectures): design, layer-by-layer build, the suite, guardrails |
| Allure, Datadog, BrowserStack, Sauce Labs | Sections 41 to 44 |
| CI: GitHub Actions, sharding, parallel runs, fixing failures, traces | Part 8 (31 lectures) and section 31 (trace viewer lab) |
| Playwright MCP, Jira, TestRail, GitHub Actions integrations | Sections 45, 47, 52, Part 8 |
| AI writing framework and test code; `.md` and skills files | Part 10 (46 lectures); section 50 is rule files and skills |
| Analogies, the why, browser + IDE + run in every demo | Fields in every lecture entry |
| Interview questions between lectures | 2 or 3 per lecture, 53 interview corners, section 54 question banks |
| A per-user demo app | Orderly (section 5); see the research report, section 3 |
| More than the Udemy competition | Gap table in `research/02-udemy-competitors.md` |
| MotionCraft + MathMotion + 1 or 2 sketchboard images | `Sketchboard:` line per lecture; production recipe below |

## Where interview preparation sits

1. **In every lecture:** 2 or 3 questions the lecture answers. They become the lecture's closing "interview check" card
   and the section quiz on Udemy.
2. **End of every section:** "Interview corner" (5 to 7 minutes) re-explains the section's ideas as questions and
   answers.
3. **Section 54:** eight question-bank lectures by theme, each question pointing to the lecture that answers it, plus
   live-coding practice and how to present the framework.
4. **Udemy extras (later phase):** practice tests built from the same questions.

## Show the real thing, and one story

The owner's rule (2026-12-10): no lecture feels like a presentation. Whenever a lecture talks about something, the
real thing is on screen: the live DOM and accessibility tree in Chrome DevTools on Orderly, the tool's own website and
the exact docs page, real Playwright runs, real trace viewer and debugger sessions, real CI pages, and proper Mermaid
and UML diagrams for framework design that match the repo. MotionCraft, MathMotion and Three.js explain; real
captures prove. At least half of every demo lecture and a third of every concept lecture is real capture. One story
runs through the course: the viewer is Orderly's first test engineer, one chapter per part. Every lecture carries a
`Real on screen` and a `Story beat` line. Full rules: [course/production/VISUAL-PLAN.md](course/production/VISUAL-PLAN.md).

## Production recipe (carried over from the Mobilewright course, with the new rules)

| Lecture type | How it is made |
|---|---|
| concept, interview | CourseSmith mixed-media film: lanes `sketch` (sketchboard), `motioncraft`, `mathmotion`. 1 or 2 sketchboard scenes. No code on screen. |
| demo | Short CourseSmith opener (hook, analogy, one diagram), then the IDE segment rendered byte for byte from a repo file, the browser recording and the real run (terminal, UI mode, report, trace or CI page). |

- Voice: ElevenLabs Tej_voice. Every lecture ends once with "Thanks for watching, and I'll see you in the next one."
- Every generated-scene brief carries the no-code sentence from the rules file; screens in drawings are blank.
- Before any upload: OCR every film (one frame every 2 seconds), compare on-screen IDE code with the repo, run
  type-check and tests on the rendered commit, and watch the first three films end to end before bulk production.
- A `docs/VERIFIED.md` log records every real run a lecture relies on.

**Three.js scenes.** 122 lectures carry a `3D scene (Three.js)` line for architecture and flow concepts (the runner,
workers and shards, the browser-server-driver protocol, the trace timeline, a request's journey, CI fan-out, context
isolation). They are not made inside CourseSmith, whose scene code may import only from `remotion` and
`@remotion/shapes`. They are built in the course's own Remotion project (`course/video`) with `@remotion/three`
(React Three Fiber), or rendered from a Three.js page we control, and joined to the lecture film like the IDE segments.
They are built once as reusable kits (see `course/production/THREEJS-PLAN.md`) and come in addition to the 1 or 2
sketchboard images. Two rules: (1) a Three.js scene carries zero readable code or code-like text, every word on screen
is a plain-English label we write, and real code appears only in IDE segments rendered from repo files; (2) if an
AI-drawn cartoon scene ever shows code, it is replaced with a MotionCraft or Three.js scene or a real code segment,
never retried as a cartoon. The pre-upload OCR scan covers the Three.js segments like every other frame of the film.

## Order of work after approval

Your instruction was CourseSmith content first, then code. One conflict with the rules to settle: narration may only
claim what a real run or the docs back, and 183 lectures have open `VERIFY` items, many of which need the app or
framework to exist. My proposal:

1. **Phase 3a:** build Orderly and the framework skeleton far enough that sections 1 to 12 run green in CI (public repo,
   created only with your go-ahead).
2. **Phase 3b:** CourseSmith scripts for sections 1 to 12, three pilot films reviewed by you, then the rest of those sections.
3. **Phase 4 onward:** repeat part by part (code and real runs first, then scripts, then recording and EC2 rendering),
   with paid-tool sections recorded inside their trial windows.
4. **Last:** OCR and code-comparison scans, upload to Udemy; you press "Submit for Review".

If you prefer the strict original order (all scripts first), concept and interview lectures (121 of 402) can be
scripted now; demo scripts would be drafted with gaps and finalised after the runs.

## Decisions needed

1. Approve the outline, or name sections to cut, merge or grow. At 39 hours it is longer than every competitor except
   one made of live-class recordings (93.5 h). A leaner version of about 300 lectures and 28 hours is possible by
   trimming sections 4, 25, 39, 42 to 45 and 52.
2. Demo app: build Orderly (recommended) or pursue Toolshop permission. Is the name "Orderly" fine?
3. Paid tools: will you open trials or plans for Datadog, BrowserStack, Sauce Labs, TestRail (and Xray or Zephyr)?
   Any you decline becomes a short docs-based overview or is dropped.
4. Order of work: the proposal above, or strict scripts-first.
5. Course title: decided, "Playwright Test Automation: Basics to Mastery".

## Decisions recorded (2026-12-10)

- Outline approved as is: 402 lectures.
- Demo app: build Orderly ourselves.
- Order of work: code first, then scripts. App and framework for sections 1 to 12 are built and green locally before
  any CourseSmith script; then three pilot films for review. No GitHub repo until the owner says so.
- Paid tools: the owner will open trials or plans for BrowserStack, Sauce Labs, Datadog and TestRail at recording time.
- Course title: "Playwright Test Automation: Basics to Mastery" (chosen 2026-12-10).
