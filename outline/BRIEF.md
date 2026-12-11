# Outline brief (for whoever writes or edits a part of the curriculum)

Course: a zero-to-expert Playwright Test course in **TypeScript only**, UI and API testing, built around an
enterprise-grade framework. Target Playwright version: **1.66** (npm `latest` on 2026-12-10; the docs site documented 1.65 that day).

## Sources you must use (never write from memory)

- `research/01-playwright-docs.md`: inventory of every official docs page, the release-notes digest (1.54 to 1.66),
  the API class list, MCP / playwright-cli / test agents, and section 7 "easy to get wrong". This is the source of truth
  for every Playwright feature, option, flag and default you name.
- `research/02-udemy-competitors.md`: what other courses cover and what reviewers complain about.
- `research/03-demo-app.md`: the demo app decision and its feature checklist (section 7).
- `research/04-integrations.md` (when present): the verified path for Allure, Datadog, BrowserStack, Sauce Labs, Jira,
  TestRail, MCP, GitHub Actions.
- `docs/CODE-ON-SCREEN-RULES.md`: binding rules for anything shown on screen.

If a feature is not in those files, either leave it out or mark the lecture `VERIFY:` with what must be checked.
Anything from the 1.66 GitHub release that playwright.dev did not yet document gets `VERIFY: re-read docs for 1.66`.
Do not teach deprecated or discouraged APIs as the way to do things; where a lecture mentions one, it says so and why.

## The app under test

Working name **Orderly**: our own small back-office web app (customers, orders, products, tasks) kept in the course repo.
One Node process, one port, SQLite, REST API with an OpenAPI document, a small GraphQL endpoint, WebSocket and SSE,
cookie session for the UI and bearer token for the API, roles admin / manager / viewer, sign-up creates an isolated
workspace per student, `POST /api/test/reset` reseeds it. Runs with `npm start` or Docker; CI starts it with `webServer`.
Its pages are listed in `research/03-demo-app.md` section 7.2: use those pages as the "real example" in lectures
(customers table, order form, date pickers, upload and download, dialogs, toasts, kanban drag and drop, iframes,
new-tab invoice, web components, live dashboard, slow dashboard, third-party widgets, i18n, responsive layout,
visual gallery, accessibility pages, service worker page, broken page, audit log, buggy build).
The app does not exist yet: describe examples as planned, and do not invent selectors, test IDs or endpoint paths beyond
those in the research file.
Extra targets, one or two lectures each: `demo.playwright.dev/todomvc` (first test), `saucelabs/the-internet` run locally
(sites you do not own), the GitHub REST API (a real public API, as the Playwright docs do).

## Teaching rules (the course owner's)

- Easy to follow. Every lecture has ONE everyday analogy and says WHY the feature exists and why we do it this way and
  not the tempting other way.
- Every demo lecture shows three things: the browser, the IDE, and the test run (terminal, UI mode, report or trace).
- Code is narrated while it appears; no silent typing. Spoken transitions. Human tone.
- No padding. A lecture is 4 to 7 minutes.
- Interview questions in every lecture (2 or 3, the kind a real interviewer asks, each answerable from that lecture).
  Every section ends with a lecture titled "Interview corner: <section topic>" that re-explains the section's concepts
  as questions and answers, so learners remember them.
- 1 or 2 sketchboard images per lecture, no more. Each image is an analogy or a diagram: people, objects, boxes, arrows,
  plain-English labels. NEVER code, commands, file names, terminal or editor content; any screen in a drawing is blank
  or shows one icon.

## Three.js scenes

The owner asked for Three.js "to create really cool animations" in architecture and concept scenes. A lecture gets a
`3D scene (Three.js)` line only where 3D genuinely helps: a system, a flow, parallelism, time, layers, fan-out,
isolation. It comes in addition to the 1 or 2 sketchboard images, never instead of them. Describe objects and motion
(boxes, lanes, packets, timelines, stacked layers, a fan of machines) in under 40 words. Scenes are built from the
reusable kits in `course/production/THREEJS-PLAN.md`.

1. **Zero code.** A Three.js scene carries no readable code or code-like text: no braces, arrows, semicolons, `$`,
   `npx`, file names, or method names in code form. Every word on screen is a plain-English label we write. Real code
   appears only in IDE segments rendered from repo files.
2. **Cartoons that show code are replaced, not retried.** If an AI-drawn CourseSmith sketchboard or stick-figure scene
   ever shows code, it is replaced with a MotionCraft or Three.js scene or a real code segment, never regenerated as a
   cartoon.

## Show the real thing (owner's rule, 2026-12-10)

No lecture is a slide presentation. Whenever a lecture talks about something, the real thing is on screen: the DOM in
Chrome DevTools on the real page, the tool's website and the exact docs page, real runs, the real trace viewer and
debugger, Mermaid and UML diagrams for framework design that match the real code. One story runs through the whole
course. Full rules: course/production/VISUAL-PLAN.md.

## Lecture types

- `concept`: CourseSmith film only (sketchboard + MotionCraft + MathMotion scenes). No code on screen.
- `demo`: short CourseSmith opener (hook, analogy, one diagram), then the IDE segment rendered from repo files, the
  browser recording and the real run.
- `interview`: the section's interview corner; concept style, question cards in plain words.

## Format for every lecture (exactly this, so the files can be merged and linted)

```
#### <S>.<L> <Title>
- **Type:** concept | demo | interview · **Length:** <n> min
- **Goal:** one sentence: what the learner can do afterwards.
- **Why:** why this exists / why this way and not the tempting alternative (one or two sentences).
- **Real example:** the concrete scenario on Orderly (or the named extra target).
- **Analogy:** one sentence.
- **Demo:** Browser: ... · IDE: ... · Run: ...   (concept and interview lectures write "none")
- **Interview questions:** 1) ... 2) ... 3) ...
- **Sketchboard:** 1) ... 2) ...   (one or two; drawings only, no code)
- **3D scene (Three.js):** optional; one sentence: what the scene shows and how it moves, plain-word labels in quotes
- **Docs:** the playwright.dev URL(s) or other source the lecture is built on
- **VERIFY:** only if something must be checked before scripting; otherwise omit this line
- **Real on screen:** the real captures this lecture shows (app page + DevTools panel, exact docs or vendor URL, the run and the screen it produces, or the Mermaid/UML diagram and its source files). Every lecture has one.
- **Story beat:** one sentence tying the hook to the Orderly story (course/production/VISUAL-PLAN.md section 4).
```

Each section starts with:

```
### Section <S>: <Title>  (<n> lectures, about <m> min)
Goal of the section, in two sentences. What the learner builds or can do by the end.
```

Style: plain words, short sentences, no marketing language, no em dashes. Feature names, options and flags are written
exactly as in the research file, in backticks. British or American spelling, but consistent.
Keep each lecture entry tight: about 90 to 130 words.
