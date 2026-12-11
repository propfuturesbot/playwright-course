# Visual and narrative plan

The owner's direction (2026-12-10), for every lecture in the course:

> "when we explain concepts like browser, show the DOM, explain all the DOM how it works along with the regular
> motioncraft and mathmotions... dont make it like a presentation... must have actual things also show when we talk
> about them... show the tools website, documentation relevant to what we are talking... For framework design do a
> proper design using the Mermaid tools and proper UML... Same with debugger, trace viewer, spend more time on the real
> stuff... a narrative across the entire application... make it real, visually fun and cool to learn"

This file turns that into rules the scripts, recordings and renders follow. It sits beside
[docs/CODE-ON-SCREEN-RULES.md](../../docs/CODE-ON-SCREEN-RULES.md) and [THREEJS-PLAN.md](THREEJS-PLAN.md); where they
overlap, the code-on-screen rules win.

## 1. The real thing, every time

When a lecture names something, the viewer sees that thing, not a drawing of it.

| When the narration talks about | On screen |
|---|---|
| The DOM, elements, attributes, the accessibility tree, shadow DOM, iframes | The real Orderly page in Chrome with DevTools open: Elements panel with the node selected and highlighted on the page, the Accessibility pane or full accessibility tree, the Properties pane. Then MotionCraft or Three.js takes the same node apart. |
| A browser concept (rendering, events, network, storage, cookies) | Chrome DevTools on Orderly: Network panel, Application panel (cookies, local storage), Console, Performance where it helps |
| A Playwright feature | Its playwright.dev page, scrolled to the exact section (the lecture's `Docs:` URL), for 5 to 15 seconds, then the IDE and a real run |
| A tool or service (BrowserStack, Sauce Labs, Datadog, Allure, TestRail, Jira, GitHub Actions, MCP clients) | The vendor's own website and the exact docs page, then the real product screen from a real run (accounts blurred) |
| A test run | The real terminal, the real HTML report, UI mode, or the headed browser, recorded from that exact code |
| Debugging | Real sessions: VS Code debugger with breakpoints, Playwright Inspector, `page.pause()`, the trace viewer with the actual failing trace, `DEBUG=pw:api` output |
| CI | The real GitHub Actions run page, its logs, artifacts, shard jobs and merged report |
| API calls | The real request and response: the API docs page on Orderly (`/api/docs`), the response in the terminal or the trace's Network tab |
| Framework design | Mermaid diagrams and UML (section 3), then the real files in the IDE |
| An AI agent | The real agent session as it happens (prompt, tool calls, files written, the run that proves it) |

Rules:

- Every lecture, concept lectures included, has at least one real segment. A concept lecture is never only animation.
- A real segment is captured, never mocked: screen recordings and screenshots of real pages and real runs, logged in
  `docs/VERIFIED.md` (date, URL or command, run ID).
- Third-party pages are shown as they are, briefly, for the part the lecture discusses. Sign-in screens, account names,
  emails and keys are blurred. Nothing is shown from a logged-in personal account that is not needed.
- Narration never claims what the page on screen does not show.

## 1b. Framing the browser (owner's rule after the 7.2 pilot, 2026-12-11)

- **Showing a page or an element:** start on the full browser window (address bar, the whole page), then zoom in on
  the element being discussed, hold while it is explained, then zoom back out to the full browser. Never open on a
  cropped fragment of a page.
- **A test run:** show the full browser for the whole run, at its real size, with the terminal visible; no crop.
- **Stepping through a test** (Inspector, `page.pause()`, VS Code debugger, UI mode, trace viewer): the browser and the
  IDE side by side, both fully visible, the current line highlighted in the IDE while the browser shows its effect.
- Go easy on zooming (owner, after 7.3): the full browser stays on screen most of the time; zoom only when an element
  would be too small to read, at most once per scene or step, never closer than about 1.8x, slow 0.8 s moves. A
  highlight box is usually better than a zoom.
- The zooms are camera moves on the real recording (the code-walk renderer and the full-visual scenes both do them);
  the recording itself is never cropped at capture.

## 2. The mix inside a lecture

A lecture is a sequence of short beats, not a slide deck. Typical shapes:

- **Demo lecture (most of the course):** hook on the real app (5 to 15 s) → one animated explanation (MotionCraft,
  MathMotion or Three.js, 20 to 60 s) → the real thing (DevTools, docs page, tool site) → IDE, code typed and
  narrated → real run → remember card.
- **Concept lecture:** hook on the real app → animated explanation → the real thing that proves it (DevTools, a run,
  a docs page) → second animated beat or a diagram → remember card.
- **Interview corner:** questions as cards, each answered with a 5 to 10 second clip of the real thing from the
  section (the DOM panel, the trace, the run), not with text alone.

Which engine draws what:

| Engine | Use it for |
|---|---|
| MotionCraft (CourseSmith) | Flows, comparisons, timelines, the "why" in plain words |
| MathMotion (CourseSmith, Manim) | Measured quantities: timeouts and retries on a time axis, worker counts against duration, shard balancing, pixel-diff thresholds, flake probability. Confirm on the first pilot film that CourseSmith keeps this lane for this subject |
| Three.js (our Remotion project) | Systems in space: the browser/server/driver stack, workers and shards, the DOM as a 3D tree, request journeys (see THREEJS-PLAN.md) |
| Sketchboard (CourseSmith) | One or two analogy boards per lecture, never code |
| Mermaid and UML (rendered from repo files) | Architecture and framework design (section 3) |
| Real capture | Everything in section 1 |

Budget: in demo lectures at least half the running time is real capture (app, DevTools, docs, IDE, runs). In
concept lectures at least a third.

## 3. Framework design in Mermaid and UML

Section 32 to 35 (and the architecture parts of sections 30 and 50) use proper diagrams, kept as source in
`docs/diagrams/*.mmd`, rendered with Mermaid's CLI into the film, and checked against the code:

- **Component diagram:** the framework layers (config, API clients, page and component objects, flows, fixtures,
  data builders, matchers, tests) and the allowed dependency direction.
- **Class diagrams (UML):** page objects and component objects with their real fields and methods; API clients;
  the fixtures type.
- **Sequence diagrams (UML):** one UI test and one API test traced through the layers; the runner, worker, fixture
  and browser for one test (section 30, matched against the captured logs).
- **State diagram:** an order's status machine in Orderly (draft, placed, paid, shipped, cancelled), from the server code.
- **Deployment diagram:** CI runners, shards, the blob reports and the merged report (Part 8).

Rules: every class, method, file and arrow in a diagram exists in the repo at the commit the film was rendered from.
A small script checks diagram names against the source before rendering; a mismatch blocks the render, like the
IDE code check. Diagrams are shown next to the real files in the IDE, not instead of them.

## 4. One story across the course

The viewer is the first test engineer at **Orderly**, a small online store for workspace gear that has just opened
its shop. Each part is a chapter of that job, and every lecture's hook comes from it. Everything in the story is
fiction about a fictional company; it makes no claims about real businesses.

| Part | Chapter |
|---|---|
| 1 Foundations | Day one at Orderly: the shop is live, nothing is tested, and a customer says checkout broke last week |
| 2 Core UI | The first bug hunt: the customers table, the order form and the playground of tricky widgets |
| 3 The test runner | The suite grows: it must run fast, in parallel, signed in as three different staff roles |
| 4 Network and browser features | The third-party widgets are flaky and the shop must work offline, on time zones and on screenshots |
| 5 API testing | The mobile team wants the API tested before the app ships |
| 6 Architecture and debugging | The 2 a.m. incident: a red build, a trace, and how Playwright really works underneath |
| 7 The framework | The team grows to five people: the suite needs layers, rules and a design everyone can follow |
| 8 CI/CD at scale | The big sale weekend: hundreds of tests on every pull request, sharded, in minutes |
| 9 Reporting and cloud | Management wants dashboards, customers use Safari and phones, and tests link to tickets |
| 10 AI | AI teammates join, and they must follow the team's rules |
| 11 Capstone and interviews | The buggy release: catch every planted defect, then tell the story in an interview |

Each section opener says where we are in the story in one or two sentences, on the real app. The story never delays
the teaching.

## 5. Per-lecture fields

Every lecture in `outline/part-*.md` carries two lines after its other fields:

- `**Real on screen:**` the real captures the lecture shows, with exact URLs (docs and vendor pages), the app page and
  DevTools panel, or the command and the screen it produces.
- `**Story beat:**` one sentence tying the lecture's hook to the Orderly story.

## 6. Checks before upload (in addition to CODE-ON-SCREEN-RULES.md section C)

- Each lecture's real segments exist as captures and are logged in `docs/VERIFIED.md`.
- Each docs or vendor page shown matches the URL in the lecture's `Real on screen` line and was captured within the
  last 30 days before the render (pages change; re-capture if older).
- Each diagram passed the name check against the repo.
- The real-capture share meets the budget in section 2 (measured from the edit list).
