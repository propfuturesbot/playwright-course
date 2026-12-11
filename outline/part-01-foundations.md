## Part 1: Foundations

### Section 1: Welcome, and the finished framework in 15 minutes  (6 lectures, about 27 min)
The learner sees the finished product before learning any part of it: a UI test, an API test, a CI run, a trace and an AI agent writing a test under written rules. By the end they know what the course builds, how to follow it, and whether it is for them.

#### 1.1 What you will build in this course
- **Type:** concept · **Length:** 4 min
- **Goal:** The learner can describe the finished framework and the path from zero to it.
- **Why:** People drop long courses when they cannot see the destination. We show the whole map first, instead of starting with installation and hoping the learner trusts us.
- **Real example:** The planned Orderly back-office app (customers, orders, products, tasks) tested through its UI and its REST API by one layered framework that also runs in CI.
- **Analogy:** Looking at the picture on the jigsaw box before you open the bag of pieces.
- **Demo:** none
- **Interview questions:** 1) What is the difference between a few test scripts and a test framework? 2) Why would a team test both the UI and the API of the same app? 3) What does a framework need besides tests before a team can rely on it?
- **Sketchboard:** 1) A road with signposts: web basics, first test, framework, CI, AI under rules. 2) A house cut open to show layers labeled tests, helpers, app.
- **Docs:** https://playwright.dev/docs/intro · research/02-udemy-competitors.md (gap table)
- **Real on screen:** https://playwright.dev/docs/intro at its opening section for ten seconds, then Orderly signed in, clicking through /dashboard, /customers, /orders and /tasks, then a Mermaid component diagram of the course framework's layers, drawn from the course repo's framework folders and shown beside them in the IDE.
- **Story beat:** Day one at Orderly: the shop is live, nothing is tested, so the new test engineer first looks at the whole job ahead.

#### 1.2 Preview: one UI test and one API test on Orderly
- **Type:** demo · **Length:** 5 min
- **Goal:** The learner can tell a UI test from an API test by watching each one run.
- **Why:** A preview with real runs beats a slide of promises. We show both kinds side by side because most courses show only the UI and the difference stays vague.
- **Real example:** Planned: a UI test finds a customer in the Orderly customers table, and an API test creates a customer through the REST API with the built-in `request` fixture.
- **Analogy:** Ordering at the restaurant counter versus phoning the kitchen directly: same kitchen, two doors.
- **Demo:** Browser: Orderly customers table while the UI test drives it with `--headed` · IDE: the two finished test files from the repo, read top to bottom · Run: `npx playwright test` in the terminal, then the HTML report with both results.
- **Interview questions:** 1) What does a UI test check that an API test cannot? 2) Why does an API test usually run faster than a UI test? 3) Which Playwright fixture sends HTTP requests without opening a page?
- **Sketchboard:** 1) A restaurant with a front counter and a kitchen phone, both leading to the same cook.
- **Docs:** https://playwright.dev/docs/writing-tests · https://playwright.dev/docs/api-testing
- **VERIFY:** Orderly does not exist yet. Record only after the two test files run green in the repo.
- **Real on screen:** Orderly /customers in the headed browser while the UI test finds a customer, then the terminal running npx playwright test, then the HTML report listing both tests green, and https://playwright.dev/docs/api-testing at its opening section beside the API test file.
- **Story beat:** The first morning at Orderly: the new engineer proves both doors into the shop, the customer screen and the API, can be checked.

#### 1.3 Preview: the CI run and the trace
- **Type:** demo · **Length:** 5 min
- **Goal:** The learner can explain what CI does with the tests and what a trace is for.
- **Why:** Tests that only run on one laptop protect nobody. We show a real failed run and its trace because the docs recommend traces, not videos or screenshots, for debugging on CI.
- **Real example:** Planned: a push to the course repo starts a GitHub Actions run, `webServer` starts Orderly, one test fails on its first try, and the trace recorded by `trace: 'on-first-retry'` shows why.
- **Analogy:** A flight recorder: nobody watches it on a good flight, everybody needs it after a bad one.
- **Demo:** Browser: the GitHub Actions run page, then the downloaded `playwright-report` artifact with the trace open · IDE: the workflow file and the `webServer` and `trace` lines of the config · Run: the real CI log and `npx playwright show-report` on the downloaded report.
- **Interview questions:** 1) What is a Playwright trace and what does it contain? 2) Why are traces preferred over videos for CI failures? 3) With `trace: 'on-first-retry'`, when is a trace recorded?
- **Sketchboard:** 1) A plane with a small black box, an arrow to an investigator replaying the flight step by step.
- **Docs:** https://playwright.dev/docs/ci-intro · https://playwright.dev/docs/trace-viewer-intro · https://playwright.dev/docs/test-webserver
- **VERIFY:** Needs a real red run from the course repo (run ID logged), not a staged one.
- **Real on screen:** The real GitHub Actions run page for the course repo with its failed job, log and playwright-report artifact, then npx playwright show-report on the downloaded report with the trace open in the trace viewer, and https://playwright.dev/docs/trace-viewer-intro at its opening section.
- **Story beat:** A customer says checkout broke last week and nobody knows why, so the engineer shows how a recorded trace would have answered that.

#### 1.4 Preview: an AI agent writes a test under our rules
- **Type:** demo · **Length:** 5 min
- **Goal:** The learner can say what "AI under rules" means and why the rules matter more than the prompt.
- **Why:** An agent with no rules writes tests that pass today and rot tomorrow. We give it the framework's written rules and hold its test to the same CI as ours, instead of accepting whatever it produces.
- **Real example:** Planned: a coding agent is asked for a test of the Orderly order form, reads the repo's rules, and produces a test that uses the framework's layers; we review the diff.
- **Analogy:** A new hire who gets the team handbook on day one, not just a desk and a deadline.
- **Demo:** Browser: Orderly order form as the agent explores it · IDE: the rules file and the agent's diff · Run: the new test in the terminal, then the same check in CI.
- **Interview questions:** 1) What are the risks of letting an AI agent write tests with no guardrails? 2) What kinds of rules would you write down for an agent? 3) Who is responsible for a test an agent wrote?
- **Sketchboard:** 1) A robot at a desk with a handbook open, a human reviewer holding a checklist beside it.
- **Docs:** https://playwright.dev/docs/test-agents · https://playwright.dev/docs/getting-started-cli · https://playwright.dev/docs/getting-started-mcp
- **VERIFY:** Decide which path the preview shows: Playwright Test Agents (`npx playwright init-agents --loop=<client>`) or a coding agent with `playwright-cli` and skills, which is where the docs now point coding agents. Where agent definitions are written for Claude Code is UNVERIFIED in the research.
- **Real on screen:** https://playwright.dev/docs/test-agents or https://playwright.dev/docs/getting-started-cli at its opening section, whichever agent path the preview uses, then the real agent session on Orderly /orders/new as it explores the order form, the repo's rules file and the agent's diff in the IDE, then the new test's run in the terminal.
- **Story beat:** Orderly's founders ask whether AI could write the missing tests, and the engineer shows it can, only with the team's written rules.

#### 1.5 How to use this course: repo, exercises and who it is for
- **Type:** concept · **Length:** 4 min
- **Goal:** The learner can find the code for any lecture, knows how exercises work and knows which sections they may skip.
- **Why:** Courses fail when the video and the repo drift apart. Here every file on screen is a file in the repo that runs in CI, so the learner never copies code from a paused video.
- **Real example:** A learner who knows TypeScript skips Section 4; a manual tester with no coding starts at Section 2; both use the same Orderly workspace and the same exercises.
- **Analogy:** A gym plan: watching the trainer lift does nothing, the plan works only if you do the reps.
- **Demo:** none
- **Interview questions:** 1) How do you keep learning material and a code base in step? 2) Why pin an app and its tests to tagged versions? 3) How would you bring a manual tester into an automation code base?
- **Sketchboard:** 1) Three doors labeled new to testing, knows another tool, knows TypeScript, all joining one corridor. 2) A folder tree drawn as plain boxes: lessons, framework, app.
- **Docs:** research/03-demo-app.md section 7.3 · docs/CODE-ON-SCREEN-RULES.md
- **VERIFY:** Repo layout, tag scheme and exercise format are not fixed yet.
- **Real on screen:** The course repo's real folder tree in VS Code with the lessons, framework and app folders opened, then docs/CODE-ON-SCREEN-RULES.md open in the IDE, then Orderly /login running from that repo in Chrome.
- **Story beat:** Before any work starts at Orderly, the new engineer sets up the desk: one repo, one running shop, one plan for the weeks ahead.

#### 1.6 Interview corner: what a test framework is and why Playwright
- **Type:** interview · **Length:** 4 min
- **Goal:** The learner can answer opening interview questions about test frameworks and Playwright's place in them.
- **Why:** Interviews start with "tell me about your framework". Answering in plain words early gives every later section a place to attach.
- **Real example:** Each answer points back to the preview: the Orderly UI test, the API test, the CI run, the trace and the agent's test.
- **Analogy:** Flash cards after the first chapter, so the words stick before the detail arrives.
- **Demo:** none
- **Interview questions:** 1) What is the difference between a UI test and an API test? 2) What is a trace and when would you open one? 3) What makes a set of tests a framework?
- **Sketchboard:** 1) An interviewer and a candidate at a table, five plain cards between them labeled UI, API, CI, trace, rules.
- **Docs:** https://playwright.dev/docs/intro · https://playwright.dev/docs/best-practices
- **Real on screen:** Five short clips from this section, each the answer to a card: Orderly /customers under a UI test, the API test in the HTML report, the GitHub Actions run page, the trace viewer, the agent's diff, then https://playwright.dev/docs/best-practices at its opening section.
- **Story beat:** At the end of day one, Orderly's founder asks the engineer to explain the plan in plain words, interview style.

### Section 2: Web and test automation from zero  (7 lectures, about 38 min)
The learner gets the web background every later lecture leans on: how a page is built, how the browser describes it to assistive technology, and how HTTP works. By the end they can say what Playwright is, which browsers it drives, and how its approach differs from other tools.

#### 2.1 How a browser turns HTML, CSS and JavaScript into a page
- **Type:** concept · **Length:** 6 min
- **Goal:** The learner can explain what the DOM is and how HTML, CSS and JavaScript each change what is on the page.
- **Why:** A test acts on the live page, not on the file the server sent. Without the DOM in mind, late-appearing and changing elements look like magic, and people reach for sleeps.
- **Real example:** The planned Orderly customers table: HTML gives the rows, CSS styles and hides things, JavaScript adds rows after the data arrives.
- **Analogy:** HTML is the skeleton, CSS is the clothes, JavaScript is the muscles that make it move.
- **Demo:** none
- **Interview questions:** 1) What is the DOM and how is it different from the HTML source? 2) Why can an element exist in the DOM and still not be visible? 3) Why might an element not be there right after the page loads?
- **Sketchboard:** 1) A figure in three layers: skeleton, clothes, muscles. 2) A tree of boxes growing from one root box labeled page.
- **3D scene (Three.js):** Three glass layers labelled "structure", "style" and "behaviour" float apart, then slide together into one lit page as a beam labelled "browser" passes through them.
- **Docs:** https://developer.mozilla.org/en-US/docs/Learn_web_development (general web background) · https://playwright.dev/docs/writing-tests
- **Real on screen:** Orderly /customers in Chrome with DevTools Elements open, one table row selected and highlighted on the page, then View Source beside it showing the rows are missing from the server's HTML, then the Network panel as the customers request arrives and the rows appear.
- **Story beat:** To find out why checkout broke, the engineer first learns how an Orderly page is really built inside the browser.

#### 2.2 The accessibility tree and why Playwright locators lean on it
- **Type:** concept · **Length:** 5 min
- **Goal:** The learner can explain what the accessibility tree is and why `page.getByRole()` is the first choice of locator.
- **Why:** CSS classes and page structure change with every redesign; roles and names change only when the user's experience changes. The docs say to prefer user-facing attributes to XPath or CSS selectors.
- **Real example:** A planned Orderly button found by its role and name, the way a screen-reader user would hear it, next to the same button found by a long CSS chain that breaks on a redesign.
- **Analogy:** Asking for "the cashier" in a shop works after a refit; "third person from the left door" does not.
- **Demo:** none
- **Interview questions:** 1) What is the accessibility tree? 2) Why does Playwright recommend role locators before CSS or XPath? 3) What does a role locator tell you about the app's accessibility when it cannot find an element?
- **Sketchboard:** 1) Two trees side by side: a big messy one labeled everything on the page, a small tidy one labeled what a user perceives. 2) A shopper asking for the cashier.
- **3D scene (Three.js):** A page lifts away to reveal a tree of glowing nodes labelled "button", "heading" and "link", and a small probe labelled "finder" travels the branches to one node.
- **Docs:** https://playwright.dev/docs/locators · https://playwright.dev/docs/best-practices · https://playwright.dev/docs/aria-snapshots
- **Real on screen:** Orderly /customers in Chrome with DevTools Elements showing the New customer link selected, then the Accessibility pane with its role and name, then the full accessibility tree view, then https://playwright.dev/docs/locators at its section on locating by role.
- **Story beat:** Orderly's customer pages will be redesigned soon, so the engineer looks for a way to find buttons that survives a redesign.

#### 2.3 HTTP basics: requests, responses, status codes and headers
- **Type:** concept · **Length:** 6 min
- **Goal:** The learner can read a request and a response: method, URL, headers, body and status code.
- **Why:** Every page load and every API test is HTTP. If the learner cannot read it, network failures, API assertions and mocking later in the course stay opaque.
- **Real example:** Planned: the Orderly customers page asks the REST API for a list; the UI sends a session cookie, an API client sends a bearer token, and the API answers with success or with errors such as 409 and 422.
- **Analogy:** A letter and its reply: the envelope carries the address and stamps (headers), the inside carries the message (body).
- **Demo:** none
- **Interview questions:** 1) What are the parts of an HTTP request and of a response? 2) What do the status code families 2xx, 4xx and 5xx mean? 3) How is a cookie session different from a bearer token?
- **Sketchboard:** 1) Two envelopes crossing between a laptop with a blank screen and a server box, one labeled request, one labeled response. 2) Three traffic lights labeled worked, your mistake, server's mistake.
- **3D scene (Three.js):** A packet labelled "request" flies from a laptop block to a server tower, gets a stamp reading "200 OK", and returns as a packet labelled "response" with a side tag reading "headers".
- **Docs:** https://developer.mozilla.org/en-US/docs/Web/HTTP · research/03-demo-app.md section 7.1
- **Real on screen:** Orderly /customers in Chrome with DevTools Network open, the customers request selected with its Headers, Response and status, then the Application panel Cookies view showing the orderly_session cookie, then the 422 answer to an invalid create on Orderly's /api/docs page.
- **Story beat:** The broken checkout could be the page or the server, so the engineer learns to read every request the Orderly shop sends.

#### 2.4 UI, API and end-to-end tests, and the test pyramid
- **Type:** concept · **Length:** 5 min
- **Goal:** The learner can place a given check at the right level and explain the trade-off in speed and confidence.
- **Why:** Teams that test everything through the browser get slow, fragile suites. Knowing the levels lets us put each check at the cheapest level that can catch the bug.
- **Real example:** For a planned Orderly order: API tests cover the validation rules, a few UI tests cover the order form, one end-to-end test covers sign in, create order, open invoice.
- **Analogy:** Checking a car: test the brake part on the bench, the brakes on the car, then take one test drive, not a thousand test drives.
- **Demo:** none
- **Interview questions:** 1) What is the test pyramid and why is it a pyramid? 2) When would you choose an API test over a UI test? 3) What does an end-to-end test prove that the lower levels cannot?
- **Sketchboard:** 1) A pyramid with three bands: many small fast checks at the bottom, few slow whole-journey checks at the top. 2) A mechanic with a part on a bench, a car on a lift, a car on the road.
- **3D scene (Three.js):** A pyramid builds from the bottom: a wide base of small blocks labelled "unit", a middle band "API", a thin glowing tip "end to end", while the camera circles and a meter labelled "cost" rises toward the tip.
- **Docs:** https://playwright.dev/docs/best-practices · https://playwright.dev/docs/api-testing · https://martinfowler.com/bliki/TestPyramid.html
- **VERIFY:** The pyramid is not in the research files; confirm the source article before scripting.
- **Real on screen:** Orderly /orders/new in Chrome with DevTools Network showing the one order request the form sends, then https://playwright.dev/docs/api-testing at its opening section, then the pyramid's source article once confirmed, the Docs line's candidate being https://martinfowler.com/bliki/TestPyramid.html.
- **Story beat:** Orderly cannot afford a slow suite, so the engineer decides which checks on the order form belong at which level.

#### 2.5 What Playwright is: Playwright Test, Playwright Library and the browsers
- **Type:** concept · **Length:** 6 min
- **Goal:** The learner can tell Playwright Test (`@playwright/test`) from Playwright Library (`playwright`) and name the browsers Playwright drives.
- **Why:** Tutorials mix the two packages and learners copy library code into tests. The docs say that for end-to-end testing you normally want `@playwright/test`: it adds the runner, web-first assertions, parallel runs, reporting, retries and automatic cleanup.
- **Real example:** The Orderly suite uses Playwright Test only, and runs on Chromium (Chrome for Testing builds since 1.57), Firefox and WebKit.
- **Analogy:** The Library is an engine; Playwright Test is the whole car, with dashboard, seat belts and service log.
- **Demo:** none
- **Interview questions:** 1) What is the difference between Playwright Test and Playwright Library? 2) Which browsers does Playwright drive, and can it drive branded Firefox or Safari? 3) What does the test runner give you that the library alone does not?
- **Sketchboard:** 1) A bare engine next to a complete car. 2) One remote control with three buttons pointing at three browser windows, each blank with one icon.
- **3D scene (Three.js):** Three stacked platforms labelled "test runner", "library" and "browsers" light up in turn, and glowing wires run from the library down to three browser blocks labelled "Chromium", "Firefox" and "WebKit".
- **Docs:** https://playwright.dev/docs/library · https://playwright.dev/docs/browsers · https://playwright.dev/docs/languages · https://playwright.dev/docs/release-notes
- **VERIFY:** The Browsers page still says "open source Chromium builds" while the 1.57 notes say Chrome for Testing. Re-read both before scripting the wording.
- **Real on screen:** https://playwright.dev/docs/library at its section comparing the library with Playwright Test, then https://playwright.dev/docs/browsers at its opening section, then the scaffolded playwright.config.ts in the IDE showing the three browser projects.
- **Story beat:** Choosing a tool for Orderly, the engineer sorts out what Playwright actually is before installing anything.

#### 2.6 How Playwright's approach differs from Selenium and Cypress
- **Type:** concept · **Length:** 5 min
- **Goal:** The learner can explain, at concept level, what Playwright does differently and what that means for daily work.
- **Why:** Interviewers ask "why Playwright?", and learners from other tools carry habits such as explicit waits. We compare ideas only, no code from other tools, so the answer is fair and short.
- **Real example:** A planned Orderly toast that appears late: with Playwright the action and the assertion wait on their own, each test starts in a fresh browser context, and the runner, report and trace come in one install.
- **Analogy:** Three ways to drive a car: shouting directions from outside, sitting in the passenger seat, or holding the wheel yourself.
- **Demo:** none
- **Interview questions:** 1) What does auto-waiting change about how you write a test? 2) Why does a fresh browser context per test help parallel runs? 3) What would you say to a team asking why they should move to Playwright?
- **Sketchboard:** 1) Three cars, each with the driver in a different position. 2) A table of plain ticks under headings waits, isolation, one install.
- **3D scene (Three.js):** Split view: on one side a control box stands outside the browser block and sends packets along a wire labelled "protocol", on the other a small box sits inside the browser. Labels "outside" and "inside".
- **Docs:** https://playwright.dev/docs/actionability · https://playwright.dev/docs/browser-contexts · https://playwright.dev/docs/library · https://playwright.dev/docs/protractor
- **VERIFY:** The research files hold no facts about how Selenium or Cypress work inside. Every statement about them must be sourced from their own official docs before scripting; statements about Playwright come from the pages above.
- **Real on screen:** Orderly's dashboard toast appearing late in Chrome with DevTools Network showing the slow request, then https://playwright.dev/docs/actionability at its opening section, then https://playwright.dev/docs/browser-contexts at its opening section.
- **Story beat:** Orderly's founder asks why not the tool a friend uses, and the engineer explains the choice without knocking the others.

#### 2.7 Interview corner: web and test automation basics
- **Type:** interview · **Length:** 5 min
- **Goal:** The learner can answer the basic web and automation questions that open most testing interviews.
- **Why:** These questions filter candidates before any Playwright question is asked. Saying the answers aloud once fixes them better than reading them.
- **Real example:** Each answer uses the planned Orderly customers page: its DOM, its accessible roles, its API call and the level each check belongs to.
- **Analogy:** A warm-up lap before the race: slow, familiar, and it stops you pulling a muscle later.
- **Demo:** none
- **Interview questions:** 1) What is the DOM and what is the accessibility tree? 2) What is the test pyramid? 3) What is the difference between Playwright Test and Playwright Library?
- **Sketchboard:** 1) A stack of question cards, the top one showing a tree, a pyramid and an envelope as small icons.
- **Docs:** https://playwright.dev/docs/locators · https://playwright.dev/docs/library · https://playwright.dev/docs/best-practices
- **Real on screen:** Short clips from this section, one per card: DevTools Elements on Orderly /customers, the Accessibility pane on its New customer link, the Network panel with the customers request, then https://playwright.dev/docs/library at its comparison section.
- **Story beat:** Before writing any Orderly test, the engineer rehearses the web basics that every later bug hunt rests on.

### Section 3: Setup on Mac and Windows  (6 lectures, about 34 min)
The learner installs everything the course needs on macOS or Windows, and knows what each generated file is for. By the end Playwright runs its example test, Orderly is running, and there is a no-install path through GitHub Codespaces.

#### 3.1 Node.js and VS Code on Mac and Windows
- **Type:** demo · **Length:** 6 min
- **Goal:** The learner has a supported Node.js (22, 24 or 26) and VS Code installed, and can check the version.
- **Why:** Most setup problems come from an old Node.js. Older tutorials say 18 or 20; the docs list only the latest 22.x, 24.x or 26.x, with Windows 11 or later (or WSL) and macOS 14 or later.
- **Real example:** A fresh Mac and a fresh Windows machine, side by side, both ending at the same version check before anything from Playwright is installed.
- **Analogy:** Checking the oven is the right type before buying ingredients.
- **Demo:** Browser: the Node.js and VS Code download pages · IDE: VS Code opened on an empty folder with its built-in terminal · Run: the Node.js version check in the terminal on both systems.
- **Interview questions:** 1) Which Node.js versions does current Playwright support? 2) Why should a team pin one Node.js version for local machines and CI? 3) What would you check first when Playwright will not install on a colleague's laptop?
- **Sketchboard:** 1) A Mac and a Windows laptop, blank screens, both plugged into one box labeled Node.js.
- **Docs:** https://playwright.dev/docs/intro (system requirements)
- **VERIFY:** The research does not cover how to install Node.js or VS Code (installer or version manager). Pick and test one method per system. Re-read docs for 1.66 system requirements.
- **Real on screen:** The Node.js and VS Code download pages in a browser, then https://playwright.dev/docs/intro at its system requirements section, then the VS Code terminal on a Mac and on Windows showing the Node.js version check.
- **Story beat:** The engineer's first Orderly task is a working machine, set up the same way the whole future team will set theirs up.

#### 3.2 `npm init playwright@latest` and every file it creates
- **Type:** demo · **Length:** 7 min
- **Goal:** The learner can scaffold a Playwright project, answer each prompt on purpose, and say what every generated file does.
- **Why:** People press Enter four times and treat the result as a black box. We read each file once now, because the whole framework later grows out of `playwright.config.ts`.
- **Real example:** A new empty folder scaffolded with the defaults: TypeScript, the `tests` folder, the GitHub Actions workflow, browsers installed; then the example test run with `npx playwright test`.
- **Analogy:** Unpacking a flat-pack box and naming every part before building, so no screw is a mystery at step 12.
- **Demo:** Browser: the HTML report from `npx playwright show-report` · IDE: `playwright.config.ts`, `package.json`, the lock file, `tests/example.spec.ts` and `.github/workflows/playwright.yml` · Run: the prompts, then `npx playwright test` and `npx playwright --version`.
- **Interview questions:** 1) What does `npm init playwright@latest` create? 2) By default, how do tests run after scaffolding: headed or headless, and on which browsers? 3) Is it safe to re-run the init command in an existing project?
- **Sketchboard:** 1) An opened flat-pack box with four labeled parts: settings, package list, example test, CI recipe.
- **Docs:** https://playwright.dev/docs/intro · https://playwright.dev/docs/ci-intro · https://playwright.dev/docs/test-configuration
- **VERIFY:** Re-read docs for 1.66: prompts and generated file list (the 1.65 intro page lists no `tests-examples` folder).
- **Real on screen:** The terminal running npm init playwright@latest with its real prompts, then each generated file in the VS Code explorer, then npx playwright test and the HTML report from npx playwright show-report, and https://playwright.dev/docs/intro at its installation section.
- **Story beat:** The engineer lays the first brick of Orderly's test project and reads every file it creates before trusting it.

#### 3.3 Installing browsers: `npx playwright install` and `--with-deps`
- **Type:** demo · **Length:** 5 min
- **Goal:** The learner can install, list and reinstall Playwright's browsers and knows when `--with-deps` is needed.
- **Why:** Each Playwright version needs its own browser binaries, so "it worked yesterday" breaks after an update. Using the browser already on the machine is tempting, but Firefox and WebKit run only as Playwright's own builds.
- **Real example:** After `npm install -D @playwright/test@latest`, the Orderly suite cannot find its browsers until `npx playwright install` is run again; the CI workflow uses `npx playwright install --with-deps` to add system dependencies.
- **Analogy:** A game console update that also needs matching game discs: new console version, new discs.
- **Demo:** Browser: none needed beyond the installed browsers launching · IDE: the install step in the workflow file · Run: `npx playwright install`, `npx playwright install --list`, `npx playwright install chromium`, and the cache folder on Mac and Windows.
- **Interview questions:** 1) Why must you re-run the browser install after updating Playwright? 2) What does `--with-deps` add? 3) How would you install only the one browser a CI job needs?
- **Sketchboard:** 1) A shelf with three boxes labeled Chromium, Firefox, WebKit, each stamped with the same version tag as the toolbox beside it.
- **Docs:** https://playwright.dev/docs/browsers · https://playwright.dev/docs/test-cli · https://playwright.dev/docs/best-practices
- **Real on screen:** https://playwright.dev/docs/browsers at its section on installing browsers, then the terminal running npx playwright install --list and npx playwright install chromium, then the browser cache folder in Finder and in Windows Explorer.
- **Story beat:** After the first Playwright update at Orderly, the suite cannot find its browsers, and the engineer learns why before it happens on CI.

#### 3.4 The Playwright VS Code extension
- **Type:** demo · **Length:** 5 min
- **Goal:** The learner can run and debug a single test from VS Code and watch it in a browser.
- **Why:** The terminal is the truth for CI, but while writing a test you want one click, a breakpoint and the browser beside the code. The docs recommend the extension for local debugging.
- **Real example:** The scaffolded example test run from the Testing sidebar with `Show Browser` on, then stopped at a breakpoint with `Debug Test`.
- **Analogy:** A car dashboard: the engine runs without it, but you would not want to drive blind.
- **Demo:** Browser: the headed browser opened by `Show Browser`, with a locator highlighted when it is clicked in code · IDE: installing the official Microsoft "Playwright" extension, the Testing sidebar, project checkboxes, the play icon, a breakpoint · Run: results and the inline error message with call log in the editor.
- **Interview questions:** 1) How do you debug a single Playwright test locally? 2) What does `Show Browser` do in the extension? 3) When would you still use the command line and not the extension?
- **Sketchboard:** 1) A dashboard with three dials labeled run, debug, pick, in front of a blank windscreen.
- **Docs:** https://playwright.dev/docs/getting-started-vscode · https://playwright.dev/docs/debug
- **Real on screen:** https://playwright.dev/docs/getting-started-vscode at its opening section, then VS Code's Testing sidebar running the example test with Show Browser on, then the debugger stopped at a breakpoint with the headed browser beside it.
- **Story beat:** To move fast on Orderly, the engineer wants one-click runs and breakpoints next to the code, not only the terminal.

#### 3.5 Clone the course repo, start Orderly, or use GitHub Codespaces
- **Type:** demo · **Length:** 7 min
- **Goal:** The learner has the course repo and a running Orderly, on their own machine or in a Codespace.
- **Why:** Public practice sites share data and vanish. Each learner runs their own copy, and a Codespace covers locked-down laptops, so nobody is blocked by installation.
- **Real example:** Planned: clone the repo, `npm ci`, `npm start`, open Orderly; then the same repo opened in GitHub Codespaces, with UI mode reached through `npx playwright test --ui-host=0.0.0.0` and the forwarded port.
- **Analogy:** Cooking at home or renting a fully fitted kitchen by the hour: same recipe, same meal.
- **Demo:** Browser: Orderly's login page locally, then the Codespace in a browser tab · IDE: the repo's folders and its start script · Run: the server start in the terminal, the planned `GET /api/health` check, and UI mode inside the Codespace.
- **Interview questions:** 1) Why run the app under test locally and not use a shared environment? 2) What is the risk of exposing UI mode with `--ui-host`? 3) How would you get a new team member running tests on day one?
- **Sketchboard:** 1) A home kitchen and a rented kitchen, the same dish on both counters.
- **Docs:** https://playwright.dev/docs/test-ui-mode · https://playwright.dev/docs/docker · research/03-demo-app.md sections 1 and 4a · https://docs.github.com/en/billing/concepts/product-billing/github-codespaces
- **VERIFY:** Orderly's port, start commands and Docker command are not final. The repo's devcontainer (the docs show a noVNC setup for headed browsers) must be built and tested. Confirm the Codespaces free quota (120 core-hours a month on personal accounts) on recording day.
- **Real on screen:** The terminal starting Orderly from the cloned repo and its health check answer, then Orderly /login in Chrome, then the same repo in a GitHub Codespace browser tab with https://playwright.dev/docs/test-ui-mode at its opening section.
- **Story beat:** Orderly's shop runs on the engineer's own machine now, and a teammate on a locked laptop can join through a Codespace.

#### 3.6 Interview corner: setup and tooling
- **Type:** interview · **Length:** 4 min
- **Goal:** The learner can answer setup questions an interviewer uses to check real hands-on experience.
- **Why:** "How do you set up Playwright on CI?" shows quickly who has done it. The answers come straight from this section.
- **Real example:** Each answer refers to the scaffolded project and the running Orderly from this section.
- **Analogy:** Naming the tools in your own toolbox without looking.
- **Demo:** none
- **Interview questions:** 1) What does `npm init playwright@latest` generate? 2) Why re-install browsers after every Playwright update? 3) Which Node.js versions are supported, and why does it matter on CI?
- **Sketchboard:** 1) An open toolbox, each tool with a plain label: runtime, editor, browsers, app.
- **Docs:** https://playwright.dev/docs/intro · https://playwright.dev/docs/browsers · https://playwright.dev/docs/getting-started-vscode
- **Real on screen:** Short clips from this section as answers: the generated files in the VS Code explorer, the terminal output of npx playwright install --list, the Testing sidebar run, then https://playwright.dev/docs/intro at its system requirements section.
- **Story beat:** End of setup week at Orderly: the engineer can explain every tool on the desk, as an interviewer would ask.

### Section 4: Just enough TypeScript for tests, skippable  (9 lectures, about 51 min)
The learner gets only the TypeScript that Playwright tests and a framework use, each idea shown inside a test. By the end they can read every line of the course code, and they know the traps: missing `await`, class fields since 1.65, and the fact that Playwright does not type-check.

#### 4.1 Variables and types
- **Type:** demo · **Length:** 5 min
- **Goal:** The learner can declare values with the right keyword and read a type annotation.
- **Why:** Types catch a wrong value before the browser opens. Plain JavaScript is tempting because it is less to type, but it moves every typo to run time.
- **Real example:** Planned: a customer name, an order total and an "is active" flag from the Orderly customers page held as typed values in a test.
- **Analogy:** Labeled jars in a kitchen: you cannot pour salt into the jar marked sugar without noticing.
- **Demo:** Browser: the Orderly customers page the values come from · IDE: a small lesson file with typed values and one deliberate type error underlined · Run: the lesson test in the terminal, then the type error reported by `tsc`.
- **Interview questions:** 1) What is the difference between `const` and `let`? 2) What does TypeScript add to JavaScript? 3) What is type inference?
- **Sketchboard:** 1) A shelf of labeled jars, a hand stopped from pouring the wrong thing into one.
- **Docs:** https://www.typescriptlang.org/docs/handbook/2/everyday-types.html · https://playwright.dev/docs/test-typescript
- **Real on screen:** Orderly /customers in Chrome with DevTools Elements on one row's name, status and created date, then the lesson file in VS Code with the deliberate type error underlined, then the tsc error in the terminal.
- **Story beat:** Orderly's tests will hold real customer values, so the engineer starts by keeping each value in the right labeled jar.

#### 4.2 Functions and arrow functions
- **Type:** demo · **Length:** 5 min
- **Goal:** The learner can write a typed function and read the arrow function passed to `test()`.
- **Why:** Every test is a function handed to `test()`. If that callback shape is unclear, the first line of every test is noise.
- **Real example:** Planned: a small helper that builds a customer name for Orderly, then the same helper called from inside a test's arrow function.
- **Analogy:** A recipe card: ingredients in, dish out, reusable every time.
- **Demo:** Browser: Orderly showing the customer the helper named · IDE: a named function, the same as an arrow function, and the callback in `test('title', async ({ page }) => {...})` · Run: the lesson test in the terminal.
- **Interview questions:** 1) What is an arrow function? 2) What is a callback, and where does a Playwright test use one? 3) Why give a function typed parameters and a return type?
- **Sketchboard:** 1) A recipe card with an arrow from ingredients to a finished dish. 2) A person handing a sealed note labeled "do this later" to a runner.
- **Docs:** https://www.typescriptlang.org/docs/handbook/2/functions.html · https://playwright.dev/docs/writing-tests
- **Real on screen:** Orderly /customers showing the customer the helper named, then the lesson file in VS Code with the named function and the arrow function side by side, then the lesson test's terminal run, and https://www.typescriptlang.org/docs/handbook/2/functions.html at its opening section.
- **Story beat:** The engineer writes the first small helper for Orderly's tests, a recipe every later test will reuse.

#### 4.3 Objects, arrays and destructuring
- **Type:** demo · **Length:** 5 min
- **Goal:** The learner can build objects and arrays and explain `{ page }` in a test signature as destructuring.
- **Why:** `async ({ page }) =>` is destructuring of the fixtures object. Learners who copy it without understanding get stuck the day they need `request` or `context` as well.
- **Real example:** Planned: one Orderly customer as an object, a list of customers as an array, and a test that asks for both `page` and `request`.
- **Analogy:** Taking only the two tools you need out of a toolbox, by name.
- **Demo:** Browser: the Orderly customers table matching the array · IDE: an object, an array, destructuring both, then the test signature with `{ page, request }` · Run: the lesson test in the terminal.
- **Interview questions:** 1) What is destructuring? 2) What does `{ page }` mean in a test's parameters? 3) How do you ask for more than one built-in fixture in a test?
- **Sketchboard:** 1) A toolbox with named tools, two lifted out by a hand.
- **Docs:** https://www.typescriptlang.org/docs/handbook/2/objects.html · https://playwright.dev/docs/test-fixtures
- **Real on screen:** Orderly /customers with DevTools Network showing the customers response as a JSON list of objects, then the lesson file in VS Code with the object, array and the page and request signature, then https://playwright.dev/docs/test-fixtures at its built-in fixtures section.
- **Story beat:** Orderly's customers arrive as lists of objects, and the engineer learns to pick out exactly the pieces a test needs.

#### 4.4 Promises and async/await: why every Playwright call is awaited
- **Type:** demo · **Length:** 7 min
- **Goal:** The learner can explain what a promise is and spot a missing `await` in a test.
- **Why:** The browser is another process, so every action takes time and returns a promise. Leaving `await` out is tempting because the code still runs, but the test moves on before the action finishes and fails somewhere else.
- **Real example:** Planned: a click on an Orderly button with `await` and without it; the second version is a real red run caused by a floating promise.
- **Analogy:** A restaurant buzzer: you get the buzzer at once, the food later, and walking off with the buzzer is not eating.
- **Demo:** Browser: Orderly reacting late in the broken run · IDE: the same test with and without `await`, read line by line · Run: the green run, then the real failing run and its error.
- **Interview questions:** 1) What is a promise? 2) What happens when you forget `await` on a Playwright action? 3) Which generic matchers such as `toEqual` need no `await`, and why do `toBeVisible()` and the other async assertions need it?
- **Sketchboard:** 1) A customer holding a buzzer while the kitchen cooks. 2) A relay runner setting off before the baton arrives.
- **Docs:** https://playwright.dev/docs/writing-tests · https://playwright.dev/docs/best-practices · https://playwright.dev/docs/protractor ("Don't forget to await")
- **VERIFY:** Capture the exact failure a missing `await` produces from a real run before scripting what the narration says about it.
- **Real on screen:** Orderly reacting late in the headed browser during the real failing run, then the terminal with the green run and the real failure side by side, then https://playwright.dev/docs/best-practices at its section on linting and floating promises.
- **Story beat:** A test at Orderly fails somewhere strange, and the engineer finds that one missing await made it rush ahead.

#### 4.5 Modules: import and export
- **Type:** demo · **Length:** 4 min
- **Goal:** The learner can export a helper from one file and import it into a test.
- **Why:** A framework is many small files. Copy and paste between test files is tempting, and it is how suites become impossible to change.
- **Real example:** Planned: the customer-name helper from 4.2 moved to its own file and imported by two Orderly tests; plus the first line of every test, `import { test, expect } from '@playwright/test'`.
- **Analogy:** A shared kitchen drawer: one good knife everyone borrows, not a copy in every room.
- **Demo:** Browser: Orderly during the two tests · IDE: the helper file with its export, the two test files with their imports, and a type-only import · Run: both tests in the terminal.
- **Interview questions:** 1) What is the difference between a named export and a default export? 2) Why keep shared test code in modules and not copy it? 3) What does `import { test, expect } from '@playwright/test'` bring in?
- **Sketchboard:** 1) One drawer with a single knife, arrows to three cooks who borrow it.
- **Docs:** https://www.typescriptlang.org/docs/handbook/2/modules.html · https://playwright.dev/docs/writing-tests · https://playwright.dev/docs/pom
- **Real on screen:** VS Code showing the helper file and the two test files with their imports, with Go to Definition jumping between them, then both tests passing in the terminal, then https://playwright.dev/docs/pom at its opening section.
- **Story beat:** Orderly's tests start copying each other, so the engineer moves the shared helper into one drawer everyone borrows from.

#### 4.6 Classes, and the 1.65 `useDefineForClassFields` change
- **Type:** demo · **Length:** 7 min
- **Goal:** The learner can write a class that takes `page` and assigns its locators in the constructor, and can explain why the shorter form now throws.
- **Why:** Page objects are classes. Since 1.65 Playwright follows `useDefineForClassFields`, so a field initializer that reads a constructor parameter property runs before the constructor body and fails. We assign in the constructor, as the docs' page object example does, and do not switch the option off.
- **Real example:** Planned: a tiny class for the Orderly login page, first written the way many tutorials show it (real failure), then fixed.
- **Analogy:** Trying to hang pictures before the wall is built: the order of work matters.
- **Demo:** Browser: Orderly login page driven by the fixed class · IDE: the failing class, the constructor-assignment fix, and the `"useDefineForClassFields": false` alternative in tsconfig, with why we do not choose it · Run: the real failing run, then the green run.
- **Interview questions:** 1) What is a constructor for? 2) Why did some page objects start failing after upgrading to Playwright 1.65? 3) What are the two fixes, and which would you pick?
- **Sketchboard:** 1) A builder holding a picture frame where no wall stands yet. 2) Two timelines: fields first then constructor, constructor then fields.
- **Docs:** https://playwright.dev/docs/test-typescript · https://playwright.dev/docs/pom · https://playwright.dev/docs/release-notes (1.65)
- **Real on screen:** https://playwright.dev/docs/release-notes at the 1.65 entry, then the real failing run in the terminal with its error, then the fixed class driving Orderly /login in the headed browser, and https://playwright.dev/docs/pom at its page object example.
- **Story beat:** The first Orderly page object breaks after an upgrade, and the engineer learns why the order of construction matters.

#### 4.7 Interfaces, types and generics, as fixtures use them
- **Type:** demo · **Length:** 6 min
- **Goal:** The learner can describe the shape of an object with an interface or type and read the angle brackets in `base.extend<MyFixtures>(...)`.
- **Why:** Fixtures, the heart of the framework later, are declared with generics. We teach only that much, because full generics theory is padding for a tester.
- **Real example:** Planned: a `Customer` shape for Orderly data, then a first look (not yet built) at a fixture type list passed to `base.extend<MyFixtures>`, so the syntax is familiar when Part 2 builds it.
- **Analogy:** A form with named boxes: anything you hand in must fill the same boxes.
- **Demo:** Browser: an Orderly customer whose fields match the interface · IDE: the interface, a typed object that breaks it, and the generic in a small fixture file · Run: the lesson test in the terminal and the type error from `tsc`.
- **Interview questions:** 1) What is an interface, and how is it different from a class? 2) What is a generic, in one sentence? 3) What does the type inside `base.extend<...>` tell TypeScript?
- **Sketchboard:** 1) A paper form with empty named boxes and a stamp that rejects a form with a box missing. 2) A vending machine with a slot labeled "any item of this shape".
- **Docs:** https://playwright.dev/docs/test-fixtures · https://www.typescriptlang.org/docs/handbook/2/generics.html
- **Real on screen:** Orderly /customers/1 in Chrome with DevTools Network showing the customer response fields, then the interface beside it in VS Code with the tsc error for the broken object, then https://playwright.dev/docs/test-fixtures at its section on creating a fixture.
- **Story beat:** Orderly's customer data needs one agreed shape, so the engineer writes it down where TypeScript can hold everyone to it.

#### 4.8 tsconfig, `tsc --noEmit` and ESLint `no-floating-promises`
- **Type:** demo · **Length:** 7 min
- **Goal:** The learner can add a type check and a lint rule so type errors and missing `await`s fail before a test runs.
- **Why:** Playwright transforms TypeScript itself and does not type-check, so a test with type errors can still run. Trusting a green run is tempting; the docs recommend `npx tsc -p tsconfig.json --noEmit` in CI and the `@typescript-eslint/no-floating-promises` rule.
- **Real example:** Planned: the broken lesson files from 4.1 and 4.4 run through the type check and the linter, which catch both problems without opening a browser.
- **Analogy:** A spell checker and a proofreader: one finds wrong words, the other finds sentences that stop halfway.
- **Demo:** Browser: none opens, which is the point; the last step runs the fixed test on Orderly · IDE: the tests' tsconfig, the options Playwright honors, the ESLint config with the rule · Run: `npx tsc -p tsconfig.json --noEmit`, the lint run, then the green test.
- **Interview questions:** 1) Does Playwright type-check your tests? 2) How do you catch a missing `await` automatically? 3) Which tsconfig options does Playwright actually read?
- **Sketchboard:** 1) Two inspectors at a conveyor belt, one checking shapes, one checking for loose ends, before a gate labeled browser.
- **Docs:** https://playwright.dev/docs/test-typescript · https://playwright.dev/docs/best-practices
- **VERIFY:** The research names the rule but not the typescript-eslint setup. Build and run the ESLint config in the repo first, and copy it from there.
- **Real on screen:** https://playwright.dev/docs/test-typescript at its section on type checking, then the terminal running npx tsc -p tsconfig.json --noEmit with its real errors and the lint run catching the floating promise, then the green test on Orderly.
- **Story beat:** Orderly's suite must catch its own mistakes before a browser opens, so the engineer adds two inspectors at the gate.

#### 4.9 Interview corner: TypeScript for testers
- **Type:** interview · **Length:** 5 min
- **Goal:** The learner can answer the TypeScript questions that come up in test automation interviews.
- **Why:** Interviewers for automation roles ask TypeScript through testing situations, not theory. These answers tie each idea to a test.
- **Real example:** Each answer points at a lesson file from this section: the missing `await`, the class that threw, the type check that caught an error.
- **Analogy:** A phrase book: not the whole language, just the sentences you will need on the trip.
- **Demo:** none
- **Interview questions:** 1) Why is every Playwright call awaited, and what is a floating promise? 2) Does Playwright type-check tests, and how do you add that check? 3) Where should a page object assign its locators, and why?
- **Sketchboard:** 1) A small phrase book with five tabs: values, functions, promises, classes, shapes.
- **Docs:** https://playwright.dev/docs/test-typescript · https://playwright.dev/docs/best-practices · https://playwright.dev/docs/pom
- **Real on screen:** Short clips from this section, one per card: the real failing run with the missing await, the tsc errors in the terminal, the 1.65 entry on https://playwright.dev/docs/release-notes, then https://playwright.dev/docs/pom at its page object example.
- **Story beat:** The engineer can now read every line of Orderly's test code and explain it the way an interviewer will ask.

### Section 5: Meet Orderly, the app we test  (4 lectures, about 22 min)
The learner gets to know the app as a user and as a tester: its pages, roles, private workspace, REST API and the switches built in for teaching. By the end they can sign up, reset their data, read the API's OpenAPI page and turn on the buggy build.

#### 5.1 A tour of Orderly and its roles
- **Type:** demo · **Length:** 6 min
- **Goal:** The learner can find their way around Orderly and say what admin, manager and viewer can each do.
- **Why:** You cannot test what you do not understand. Ten minutes as a user now saves guessing later, and roles decide which tests need which sign-in.
- **Real example:** Planned tour: login, customers table, order form, products, tasks kanban board, live dashboard, and one page that looks different for admin, manager and viewer.
- **Analogy:** Walking round a new office on your first day, and learning who holds which keys.
- **Demo:** Browser: the tour, signed in as each of the three roles · IDE: the app's folder in the repo and the list of pages in its notes · Run: the app started with `npm start` in the terminal.
- **Interview questions:** 1) How do you learn an application before you automate it? 2) Why do user roles matter for test design? 3) What would you ask a product owner before writing the first test?
- **Sketchboard:** 1) An office floor plan with rooms labeled customers, orders, products, tasks. 2) Three people with key rings of different sizes.
- **Docs:** research/03-demo-app.md sections 7.1 and 7.2
- **VERIFY:** Orderly does not exist yet; page names and role permissions must be taken from the built app.
- **Real on screen:** Orderly in Chrome signed in as admin, manager and viewer in turn, walking /dashboard, /customers, /orders/new and /tasks, then DevTools Network showing the 403 response a viewer gets for a change, then the app's folder in the IDE.
- **Story beat:** Day one continues: the engineer walks round the Orderly shop, learning every room and which staff role holds which key.

#### 5.2 Your own workspace, the reset, and the REST API with its OpenAPI page
- **Type:** demo · **Length:** 7 min
- **Goal:** The learner can sign up for a private workspace, reseed it, and read an endpoint in the API's OpenAPI page.
- **Why:** Shared test data is why tests pass alone and fail together. Each sign-up creates an isolated workspace with seed data, and `POST /api/test/reset` puts it back, so we never clean up by hand through the UI.
- **Real example:** Planned: sign up, delete a few customers, call `POST /api/test/reset` and see the seed data return; then open the Swagger UI built from `/api/openapi.json` and read the customers endpoint. The UI uses a cookie session, the API a bearer token.
- **Analogy:** A hotel room that housekeeping returns to the same state before every guest.
- **Demo:** Browser: Orderly before and after the reset, then the Swagger UI page · IDE: the workspace and reset notes in the repo · Run: the reset call made from the Swagger UI, with its real response.
- **Interview questions:** 1) How do you keep test data from leaking between tests or testers? 2) What is an OpenAPI document and how does a tester use it? 3) Why reset data through an endpoint and not through the UI?
- **Sketchboard:** 1) A row of identical hotel rooms, one per guest, a housekeeper resetting one. 2) A menu card listing dishes, standing for the API's list of endpoints.
- **Docs:** research/03-demo-app.md section 7.1 · https://playwright.dev/docs/api-testing · https://playwright.dev/docs/best-practices
- **VERIFY:** Endpoint behavior and the Swagger UI location come from the built app; only `/api/test/reset`, `/api/test/seed`, `/api/test/workspace`, `/api/health`, `/api/auth/login` and `/api/openapi.json` are named in the research.
- **Real on screen:** Orderly /customers before and after the reset, then Orderly's /api/docs page with the customers endpoint opened and the reset call made from it with its real response, then DevTools Application showing the session cookie for the new workspace.
- **Story beat:** The engineer gets a private copy of Orderly's shop that can be put back to its first morning state at any time.

#### 5.3 Built to teach: the buggy build, delay and fault switches
- **Type:** demo · **Length:** 5 min
- **Goal:** The learner can switch on the buggy build and the delay and fault switches, and knows what each is for in later sections.
- **Why:** A test suite that has never seen a bug proves nothing, and a fast local app hides timing problems. Real apps do not offer safe ways to break them, so ours does.
- **Real example:** Planned: the same Orderly page in the normal build and with `?build=buggy` (10 to 15 planted defects), then an API call slowed with `x-orderly-delay` and failed with `x-orderly-fail`.
- **Analogy:** A flight simulator: you can order an engine failure on purpose and practice safely.
- **Demo:** Browser: a page in both builds, then the slow dashboard under a delay · IDE: the switches' notes in the repo · Run: the Section 1 preview test run against the buggy build, failing for real.
- **Interview questions:** 1) How do you prove that a test can actually fail? 2) Why is a deliberately slow or failing backend useful for automation? 3) What is the risk of fault switches in an app, and how would you limit it?
- **Sketchboard:** 1) A flight simulator cabin with a blank screen and a panel of switches labeled slow, fail, bug.
- **Docs:** research/03-demo-app.md sections 7.1 and 7.2
- **VERIFY:** The research gives the header names only as examples ("e.g."). Confirm the final switch names, and that they are accepted only on `/api`, from the built app.
- **Real on screen:** The same Orderly page in the normal build and with the buggy build switched on, then /dashboard under a delay with DevTools Network showing the slow call, then the Section 1 preview test failing for real in the terminal.
- **Story beat:** To trust any test of Orderly's checkout, the engineer first breaks the shop on purpose and watches the tests catch it.

#### 5.4 Interview corner: the app under test and test data
- **Type:** interview · **Length:** 4 min
- **Goal:** The learner can answer questions about test environments, test data and testability.
- **Why:** Senior interviews move quickly from "how do you click" to "how do you manage data and environments". Orderly gives the learner a concrete story to tell.
- **Real example:** Each answer uses Orderly: one workspace per student, the reset endpoint, the OpenAPI page and the buggy build.
- **Analogy:** Telling a story from your own kitchen, not quoting a cookbook.
- **Demo:** none
- **Interview questions:** 1) How do you isolate test data when tests run in parallel? 2) What makes an application easy to test? 3) How would you check that your suite catches real defects?
- **Sketchboard:** 1) Four cards on a table with small icons: a hotel room, a reset button, a menu card, a switch panel.
- **Docs:** research/03-demo-app.md section 7 · https://playwright.dev/docs/best-practices
- **Real on screen:** Short clips from this section, one per card: the per-workspace sign-up on Orderly, the reset call on /api/docs, the buggy build failing the preview test, then https://playwright.dev/docs/best-practices at its section on test isolation.
- **Story beat:** The engineer can now tell Orderly's founder how the shop's test data stays clean, and say it in an interview too.

### Section 6: Your first tests  (8 lectures, about 50 min)
The learner writes and runs real tests, first on a public demo page and then on Orderly, and uses the main tools once each: the command line, the HTML report, UI mode and codegen. By the end they can read a test, run exactly the tests they want, and understand a failure message.

#### 6.1 Anatomy of a test: `test`, `expect` and the `page` fixture
- **Type:** demo · **Length:** 6 min
- **Goal:** The learner can name every part of a test and say where `page` comes from.
- **Why:** Nobody launches or closes a browser in a Playwright test. The runner gives each test a fresh `page` in its own browser context, so tests cannot leak state into each other; doing it by hand is the tempting way, and it is slower and leaks.
- **Real example:** The scaffolded example test from Section 3, read line by line: the import, the title, the callback, `page.goto()`, one locator, one assertion.
- **Analogy:** A hotel room handed to you clean with the key: you did not build it and you do not clean it when you leave.
- **Demo:** Browser: the page the example test opens, headed · IDE: the example test with each part named as it is read · Run: `npx playwright test` on that one file.
- **Interview questions:** 1) What are the building blocks of a Playwright test? 2) What is the `page` fixture and who creates it? 3) How does Playwright keep one test's cookies and storage away from another's?
- **Sketchboard:** 1) A test drawn as a sandwich: title on top, steps in the middle, check at the bottom. 2) A receptionist handing a key to a clean room.
- **Docs:** https://playwright.dev/docs/writing-tests · https://playwright.dev/docs/browser-contexts · https://playwright.dev/docs/test-fixtures
- **Real on screen:** The scaffolded example test in VS Code read line by line, then its headed run in the terminal, then https://playwright.dev/docs/browser-contexts at its opening section beside https://playwright.dev/docs/writing-tests at its first test section.
- **Story beat:** Before testing Orderly's checkout, the engineer takes one test apart to know every part by name.

#### 6.2 Your first test, on demo.playwright.dev/todomvc
- **Type:** demo · **Length:** 7 min
- **Goal:** The learner can write a test from an empty file: go to a page, act on it, and assert the result.
- **Why:** The first test should need nothing but Playwright, so setup problems and test problems do not mix. The official docs use this page too. We assert with a web-first assertion, not by reading a value and comparing it, because the assertion retries on its own.
- **Real example:** On demo.playwright.dev/todomvc: add a to-do item and assert that it appears in the list.
- **Analogy:** A first driving lesson in an empty car park, before any traffic.
- **Demo:** Browser: the TodoMVC page as the test types and the item appears · IDE: the test written line by line from the repo file, each line narrated · Run: `npx playwright test` on the file with `--headed`, then headless.
- **Interview questions:** 1) What are the three steps most UI tests follow? 2) What is a web-first assertion and why prefer it to `isVisible()` inside `expect`? 3) What does `page.goto()` wait for before continuing?
- **Sketchboard:** 1) An empty car park with a learner car and three cones labeled go, do, check.
- **Docs:** https://playwright.dev/docs/writing-tests · https://playwright.dev/docs/codegen-intro · https://playwright.dev/docs/best-practices
- **VERIFY:** The research holds no locators for the TodoMVC page. Take them from the live page (with Pick Locator) and from a green run, not from memory. Third-party page: keep a local fallback.
- **Real on screen:** https://demo.playwright.dev/todomvc/ in Chrome with DevTools Elements on the new to-do input, then the test written in VS Code, then the terminal running npx playwright test with --headed and then headless, and https://playwright.dev/docs/writing-tests at its first test section.
- **Story beat:** The engineer writes a first real test on a quiet public page, before taking on the Orderly shop itself.

#### 6.3 The same test idea on Orderly
- **Type:** demo · **Length:** 6 min
- **Goal:** The learner can write a first test against their own running Orderly.
- **Why:** A toy page hides what real apps add: a sign-in, real data, a server that must be running. Meeting those now, in a small dose, makes the framework's later answers (`baseURL`, `storageState`, `webServer`) feel earned.
- **Real example:** Planned: sign in on the Orderly login page and assert that a seeded customer is visible in the customers table, finding elements by role and label.
- **Analogy:** Leaving the car park for a quiet street: same controls, real surroundings.
- **Demo:** Browser: Orderly login then the customers table, headed · IDE: the test file, with the repeated sign-in steps pointed out as something we will remove later · Run: `npx playwright test` on the file, then a run with the app stopped to show what that failure looks like.
- **Interview questions:** 1) What changes when you move from a demo page to a real application? 2) Why is signing in through the UI in every test a problem at scale? 3) What must be true about test data for this assertion to be stable?
- **Sketchboard:** 1) A learner car turning from a car park onto a quiet street with one signpost labeled sign in.
- **Docs:** https://playwright.dev/docs/writing-tests · https://playwright.dev/docs/locators · research/03-demo-app.md section 7.2
- **VERIFY:** Orderly does not exist yet; roles, labels and seed names must come from the built app. Do not invent selectors.
- **Real on screen:** Orderly /login in Chrome with DevTools Elements on the Email field and the Accessibility pane showing its label, then the headed run to /customers, then the terminal with the real failure when the app is stopped.
- **Story beat:** The first test on Orderly itself: sign in and find a known customer, the shop's first green check.

#### 6.4 Running tests from the command line
- **Type:** demo · **Length:** 6 min
- **Goal:** The learner can run all tests, one file, one test by line, a headed run and a single project.
- **Why:** Running everything every time is slow, and CI only speaks command line. Knowing five commands well beats knowing the whole options table badly.
- **Real example:** The Section 6 tests so far, run as: `npx playwright test`, one file, `file:line`, `--headed`, `--project=chromium`, and by title with `-g`.
- **Analogy:** A TV remote: you do not need every button, you need power, channel and volume without looking.
- **Demo:** Browser: the headed run, then nothing visible in the headless runs · IDE: the `projects` list in `playwright.config.ts` that `--project` chooses from · Run: each command in the terminal with its real output, on Mac and Windows.
- **Interview questions:** 1) How do you run a single test from the command line? 2) By default, are tests headed or headless, and do they run in parallel? 3) How do you run tests on only one browser?
- **Sketchboard:** 1) A remote control with five large buttons labeled all, file, line, watch, browser.
- **Docs:** https://playwright.dev/docs/running-tests · https://playwright.dev/docs/test-cli · https://playwright.dev/docs/intro
- **VERIFY:** Re-read docs for 1.66: since 1.64 a project can set `default: false`, so "all projects run by default" depends on the config. Check the scaffolded config before saying it.
- **Real on screen:** https://playwright.dev/docs/running-tests at its section on running tests from the command line, then each command run in the terminal on Mac and on Windows with its real output, then the projects list in playwright.config.ts in the IDE.
- **Story beat:** Orderly's tests multiply, so the engineer learns to run exactly the one that matters right now.

#### 6.5 The HTML report and reading a failure message
- **Type:** demo · **Length:** 7 min
- **Goal:** The learner can open the HTML report and read a failure from top to bottom: what was expected, what was found, and where.
- **Why:** Beginners see red, panic and re-run. The message already says which locator, which assertion and how long it waited; reading it calmly is the skill. We use a real failure from the buggy build, not a staged one.
- **Real example:** Planned: the Orderly test from 6.3 run against `?build=buggy`, where one planted defect makes an assertion fail; the report opens on its own because a test failed.
- **Analogy:** A doctor's chart: symptom, measurement, where it hurts, in that order.
- **Demo:** Browser: the HTML report, its filters, the failed test's steps and error · IDE: the line the report points to · Run: the failing run in the terminal with the `list` output, then `npx playwright show-report`.
- **Interview questions:** 1) What does a failed assertion message tell you? 2) When does the HTML report open automatically? 3) What is your first step when a test fails?
- **Sketchboard:** 1) A clipboard chart with three rows: expected, found, where. 2) A calm reader and a panicking one looking at the same red light.
- **Docs:** https://playwright.dev/docs/running-tests · https://playwright.dev/docs/test-reporters · https://playwright.dev/docs/test-assertions
- **VERIFY:** The exact wording of the failure comes from the real run; narration about timeouts must match the docs (5 seconds for `expect`, 30 seconds per test).
- **Real on screen:** The terminal with the real failing run against Orderly's buggy build in the list output, then the HTML report opening on its own with the failed test's steps and error, then https://playwright.dev/docs/test-reporters at its HTML reporter section.
- **Story beat:** A planted bug in Orderly's buggy build turns the test red, and the engineer reads the failure calmly instead of re-running.

#### 6.6 UI mode and codegen: first look
- **Type:** demo · **Length:** 7 min
- **Goal:** The learner can open UI mode to watch and re-run a test, and use codegen to record actions and pick a locator.
- **Why:** UI mode shows every step with the page as it was, which beats adding print lines. Codegen is a fine way to find a locator; keeping its whole recording as the test is tempting, and gives long tests nobody designed.
- **Real example:** The TodoMVC test in UI mode with watch on; then `npx playwright codegen demo.playwright.dev/todomvc` to record two actions and one 'assert visibility', and Pick Locator on Orderly.
- **Analogy:** UI mode is a video replay with a pause button; codegen is a dictation machine whose draft you still edit.
- **Demo:** Browser: the codegen browser window with the Playwright Inspector · IDE: the recorded code pasted beside the hand-written test and compared · Run: `npx playwright test --ui`, the timeline, the actions list and watch mode re-running on save.
- **Interview questions:** 1) What is UI mode and when do you use it? 2) What does codegen generate, and which locators does it prefer? 3) Why not keep recorded tests as they are?
- **Sketchboard:** 1) A replay screen (blank, one play icon) with a slider under it. 2) A dictation machine printing a draft that a person marks up with a pen.
- **Docs:** https://playwright.dev/docs/test-ui-mode · https://playwright.dev/docs/codegen-intro · https://playwright.dev/docs/codegen
- **Real on screen:** UI mode from npx playwright test --ui with the timeline and watch mode, then the codegen browser on https://demo.playwright.dev/todomvc/ with the Playwright Inspector, then Pick Locator on Orderly /customers, and https://playwright.dev/docs/codegen-intro at its opening section.
- **Story beat:** Hunting checkout bugs at Orderly is faster with a replay screen and a locator picker, so the engineer learns both.

#### 6.7 `test.describe` and hooks: first look
- **Type:** demo · **Length:** 6 min
- **Goal:** The learner can group tests with `test.describe` and move repeated steps into `test.beforeEach`.
- **Why:** The sign-in steps are now copied into every Orderly test. Hooks remove the copy; later, fixtures will do it better, and we say so now so hooks are not mistaken for the final answer.
- **Real example:** Planned: two Orderly customers tests in one `test.describe`, with sign-in moved to `test.beforeEach`; a short look at `test.beforeAll`, which runs once per worker and runs again in a new worker after a failure.
- **Analogy:** Laying the table before every meal versus building the dining room once.
- **Demo:** Browser: Orderly signing in before each test · IDE: the file before and after the hook, read aloud · Run: the grouped tests in the terminal and in the report, where the group title appears.
- **Interview questions:** 1) What is the difference between `beforeEach` and `beforeAll`? 2) Is `beforeAll` guaranteed to run only once per file? 3) What does the docs' advice "a little duplication is OK" mean for hooks?
- **Sketchboard:** 1) A table being laid before each of three meals, and one dining room built once behind them.
- **Docs:** https://playwright.dev/docs/writing-tests · https://playwright.dev/docs/test-annotations · https://playwright.dev/docs/best-practices
- **Real on screen:** The Orderly customers tests in VS Code before and after the hook, then the headed run signing in before each test, then the HTML report showing the describe group title, and https://playwright.dev/docs/best-practices at its section on test isolation.
- **Story beat:** Every Orderly test now repeats the same sign-in, and the engineer takes the first step toward removing the copies.

#### 6.8 Interview corner: first tests and the basic tools
- **Type:** interview · **Length:** 5 min
- **Goal:** The learner can answer the first round of Playwright questions with confidence.
- **Why:** These are the questions a screening call opens with. Every answer was shown on screen in this section, so the learner is recalling, not memorizing.
- **Real example:** Each answer points at this section's work: the TodoMVC test, the Orderly test, the failing run against the buggy build.
- **Analogy:** A driving theory test after the first lessons: you have already done everything it asks.
- **Demo:** none
- **Interview questions:** 1) Walk me through the parts of a Playwright test. 2) How do you run one test, headed, on one browser? 3) What is the difference between `beforeEach` and `beforeAll`, and what do you do first when a test fails?
- **Sketchboard:** 1) A learner holding a short checklist with four icons: test, run, report, hook.
- **Docs:** https://playwright.dev/docs/writing-tests · https://playwright.dev/docs/running-tests · https://playwright.dev/docs/test-ui-mode
- **Real on screen:** Short clips from this section, one per card: the TodoMVC test in the headed browser, the single-test command in the terminal, the HTML report's failed test against the buggy build, then https://playwright.dev/docs/test-ui-mode at its opening section.
- **Story beat:** End of day one at Orderly: the shop has its first green tests and the engineer can explain each one.
