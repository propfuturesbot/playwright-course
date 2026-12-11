## Part 3: The test runner

### Section 13: Configuration  (7 lectures, about 38 min)
The learner reads and writes `playwright.config.ts` with confidence and knows which option belongs where. By the end the course repo has a config that starts Orderly by itself, reads its settings from the environment and can be overridden from the command line.

#### 13.1 `defineConfig`: runner options and `use` options
- **Type:** demo · **Length:** 5 min
- **Goal:** Explain every line of the basic config and say whether an option is a runner option or a `use` option.
- **Why:** The docs state "test runner options are top-level, do not put them into the `use` section". Mixing the two is the most common config mistake, and the option is then silently in the wrong place.
- **Real example:** The Orderly config with `testDir`, `fullyParallel`, `forbidOnly`, `retries`, `workers`, `globalTimeout`, `reporter` at the top and `baseURL` and `trace` inside `use`.
- **Analogy:** The top level is the rules of the race, `use` is the equipment each runner carries.
- **Demo:** Browser: Orderly login page opened through `baseURL` · IDE: walk the config top to bottom, move one option to the wrong level and back · Run: terminal run, then the HTML report.
- **Interview questions:** 1) What is the difference between a top-level option and a `use` option? 2) Why does the basic config set `globalTimeout`? 3) What does `workers: '50%'` mean?
- **Sketchboard:** 1) A race organiser holding a rule sheet next to a runner holding a kit bag, labelled "how the run behaves" and "what each test gets".
- **Docs:** https://playwright.dev/docs/test-configuration
- **Real on screen:** The Configuration page at https://playwright.dev/docs/test-configuration, scrolled to its basic configuration example and the note that runner options stay out of use. Then Orderly /login opened through baseURL in a headed run, and the terminal run followed by the HTML report from npx playwright show-report.
- **Story beat:** Day one of the growing suite: before Orderly's tests can scale, the team needs one config everyone reads the same way.

#### 13.2 Which files are tests: `testDir`, `testMatch`, `testIgnore`
- **Type:** demo · **Length:** 4 min
- **Goal:** Control which files the runner collects.
- **Why:** The default match is `**/*.@(spec|test).?(c|m)[jt]s?(x)`. When a helper file runs as a test, or a test never runs, this pattern is the reason, so we learn it instead of guessing.
- **Real example:** Orderly tests live in one folder with UI specs, API specs and `*.setup.ts` files. We keep a work-in-progress folder out of the run with `testIgnore` and list what is collected with `--list`.
- **Analogy:** A librarian told which shelf to look at and which book covers count as novels.
- **Demo:** Browser: none needed, one Orderly page as proof the collected test runs · IDE: set `testDir`, add `testIgnore`, rename a file so it stops matching · Run: `--list` before and after.
- **Interview questions:** 1) Which file names does Playwright treat as tests by default? 2) How do you exclude a folder from the run? 3) How do you see which tests would run without running them?
- **Sketchboard:** 1) A sieve over a pile of papers: papers with a "test" stamp fall through to the runner, the rest stay behind.
- **Docs:** https://playwright.dev/docs/test-configuration · https://playwright.dev/docs/test-cli
- **Real on screen:** The Configuration page at https://playwright.dev/docs/test-configuration, section on filtering tests (testDir, testMatch, testIgnore), and the --list flag on https://playwright.dev/docs/test-cli. Then the terminal output of npx playwright test --list before and after testIgnore, showing the work-in-progress folder dropping out.
- **Story beat:** Half-finished specs keep sneaking into Orderly's runs, so the team decides exactly which files count as tests.

#### 13.3 A tour of the `use` options
- **Type:** concept · **Length:** 6 min
- **Goal:** Name the groups of `use` options and place any option in its group.
- **Why:** There are 38 `TestOptions`. Learning them as five groups (basic, emulation, network, recording, other) is easier than a flat list, and tells you where to look later.
- **Real example:** Orderly needs one from each group: `baseURL` and `storageState`; `locale` and `viewport`; `extraHTTPHeaders` and `ignoreHTTPSErrors`; `trace`, `screenshot`, `video`; `testIdAttribute` and `headless`. Pass-through groups are `launchOptions`, `contextOptions`, `connectOptions`.
- **Analogy:** A toolbox with labelled drawers: you remember the drawer first, the tool second.
- **Demo:** none
- **Interview questions:** 1) What are the default values of `actionTimeout` and `navigationTimeout`? 2) How many modes do `trace` and `video` have, and name three? 3) Does a context you create with `browser.newContext()` inherit the `use` options?
- **Sketchboard:** 1) A five-drawer toolbox labelled Basic, Emulation, Network, Recording, Other. 2) Seven small lamps in a row for the recording modes, some lit only after a failure or a retry.
- **Docs:** https://playwright.dev/docs/test-use-options · https://playwright.dev/docs/api/class-testoptions
- **Real on screen:** The Test use options page at https://playwright.dev/docs/test-use-options, scrolled through its groups (basic, emulation, network, recording, other), then the TestOptions list at https://playwright.dev/docs/api/class-testoptions. One real capture of Orderly /customers with DevTools Network panel open, showing extraHTTPHeaders on the request headers.
- **Story beat:** Every Orderly test now needs the same equipment, so the team learns which drawer of use options holds each piece.

#### 13.4 Three scopes: global, project and `test.use`
- **Type:** demo · **Length:** 5 min
- **Goal:** Set an option at the right scope and predict which value wins.
- **Why:** Copying `locale` into every file is tempting. Scopes let you set a default once and override it only where a test really differs.
- **Real example:** Orderly i18n page: English globally, a German project with its own `use`, and one describe block that calls `test.use({ locale })` for the right-to-left language. We also reset an option with `test.use({ baseURL: undefined })`.
- **Analogy:** A company dress code, a team rule on top of it, and one person with a special exception for a day.
- **Demo:** Browser: the i18n page in three languages · IDE: the same option at config, project and `test.use` level · Run: UI mode showing the three results.
- **Interview questions:** 1) What are the three places a `use` option can be set? 2) What does `test.use({ baseURL: undefined })` do? 3) Why can `test.use` not be called inside a test body?
- **Sketchboard:** 1) Three nested boxes: Company, Team, One person, with an arrow showing the innermost one wins.
- **Docs:** https://playwright.dev/docs/test-use-options
- **VERIFY:** The research file lists the scopes as global, per-project and per-file/describe; confirm the exact error text when `test.use` is called inside a test before using question 3.
- **Real on screen:** The Test use options page at https://playwright.dev/docs/test-use-options, section on configuration scopes. Then UI mode from npx playwright test --ui showing the planned Orderly i18n page under the global, German project and test.use locales, with DevTools Elements panel on the html node showing its lang attribute.
- **Story beat:** Orderly's German customers arrive, and the team sets the language once per scope instead of in every file.

#### 13.5 `webServer`: let the run start Orderly
- **Type:** demo · **Length:** 7 min
- **Goal:** Configure `webServer` so one command starts the app, waits until it is ready and runs the tests.
- **Why:** "Start the app in another terminal first" fails on CI and for new team members. `webServer` with `url` readiness removes that step; `port` is deprecated, so we use `url`.
- **Real example:** `command` is Orderly's `npm start`, `url` is its `GET /api/health`, `reuseExistingServer: !process.env.CI`. Then `wait` with a `stdout` regular expression and a named group that becomes an environment variable, `gracefulShutdown`, `name`, and the array form for two servers.
- **Analogy:** A stage manager who opens the theatre, checks the lights are on, and only then lets the actors in.
- **Demo:** Browser: Orderly served by the run itself · IDE: the `webServer` block, then the array form · Run: terminal with the server log prefix, and a second run that reuses the running server.
- **Interview questions:** 1) Which status codes count as "ready" for `url`? 2) What does `reuseExistingServer: false` do if the port is taken? 3) If both `url` and `wait` are set, when is the server considered started?
- **Sketchboard:** 1) A stage manager switching on a theatre, a green light, then actors walking in. 2) Two kitchens (front and back) that must both open before the restaurant does.
- **Docs:** https://playwright.dev/docs/test-webserver · https://github.com/microsoft/playwright/releases/tag/v1.66.0
- **VERIFY:** re-read docs for 1.66: `testProject.webServer` (starts only when the project or a dependent is selected, after `globalSetup`, stops before `globalTeardown`). Show it only after playwright.dev documents it.
- **Real on screen:** The Web server page at https://playwright.dev/docs/test-webserver, sections on the webServer block and multiple web servers. Then the terminal run with the server log prefix as Orderly starts by itself, Orderly /api/health opened in the browser, and a second run that reuses the running server. The 1.66 per-project webServer is not shown.
- **Story beat:** New teammates keep forgetting to start Orderly first, so the run itself opens the shop before any test walks in.

#### 13.6 Environment variables, `.env` and the CLI flags that override config
- **Type:** demo · **Length:** 6 min
- **Goal:** Drive the config from the environment and override it for one run from the command line.
- **Why:** Hard-coding URLs and passwords in the config is the tempting way; the docs advise against secrets in source code. The config stays the default and the environment or a flag changes one run.
- **Real example:** `baseURL` chosen from an environment variable, a `.env` file loaded with the `dotenv` package in the config, and one-off overrides: `--workers`, `--retries`, `--timeout`, `--global-timeout`, `--reporter` (replaces) against `--add-reporter` (adds), `--trace`, `--headed`, `--project`, `--config`, `--output`.
- **Analogy:** The thermostat has a programmed schedule, but you can still press "warmer" for tonight.
- **Demo:** Browser: Orderly opened on the URL taken from the environment · IDE: the config reading `process.env`, the `.env` file, the ignore rule for it · Run: the same suite with three different flag sets.
- **Interview questions:** 1) How would you run the same suite against staging without editing the config? 2) What is the difference between `--reporter` and `--add-reporter`? 3) Where should passwords for tests live?
- **Sketchboard:** 1) A thermostat with a weekly schedule and a hand pressing a temporary override button.
- **Docs:** https://playwright.dev/docs/test-parameterize · https://playwright.dev/docs/test-cli
- **Real on screen:** The Parameterize tests page at https://playwright.dev/docs/test-parameterize, section on passing environment variables and the .env file, then the options table at https://playwright.dev/docs/test-cli. Then Orderly /login opened on the URL taken from the environment, and three terminal runs of the same suite with different flags, including --reporter against --add-reporter.
- **Story beat:** Orderly now has a staging copy, and the same suite must point at it without anyone editing the config.

#### 13.7 Interview corner: Configuration
- **Type:** interview · **Length:** 5 min
- **Goal:** Answer the usual configuration questions in plain words without looking at a config file.
- **Why:** Interviewers use the config to find out whether a candidate has set up a project or only written tests inside one.
- **Real example:** Each answer points back to the Orderly config built in this section.
- **Analogy:** Reading a floor plan aloud to someone who has never seen the house.
- **Demo:** none
- **Interview questions:** 1) Walk me through your `playwright.config.ts`. 2) Top-level option or `use` option: how do you decide? 3) How does your suite start the application on CI, and how does it know the app is ready?
- **Sketchboard:** 1) A floor plan of a house with rooms labelled Runner rules, Test equipment, Projects, Web server.
- **Docs:** https://playwright.dev/docs/test-configuration · https://playwright.dev/docs/test-use-options · https://playwright.dev/docs/test-webserver · https://playwright.dev/docs/test-cli
- **Real on screen:** Each answer cuts to a clip from the section: the Configuration page at https://playwright.dev/docs/test-configuration, the Orderly config file in the IDE, the terminal log of webServer starting Orderly, and the HTML report from the run. A Mermaid diagram of config, projects and webServer drawn from the repo's playwright.config.ts.
- **Story beat:** A new hire asks how Orderly's suite is set up, and the learner explains the config without opening it.

### Section 14: Organising tests: hooks, annotations, tags, steps  (7 lectures, about 39 min)
The learner structures a growing suite so that a report reads like a description of the product. By the end the Orderly tests are grouped, tagged, annotated with ticket ids, split into steps and protected against a forgotten `test.only`.

#### 14.1 Groups and hooks: `test.describe`, `beforeEach`, `beforeAll`
- **Type:** demo · **Length:** 6 min
- **Goal:** Group tests and run shared setup in the right hook, in the order you expect.
- **Why:** Hooks remove repeated setup. The trap is `beforeAll`: it runs once per worker, and it runs again in a new worker after a failure, so it is not "once per file".
- **Real example:** Customers table tests in a `test.describe`. `beforeEach` opens the customers page; a planned `beforeAll` reseeds the workspace with `POST /api/test/reset`. We fail one test on purpose and watch `beforeAll` run again.
- **Analogy:** `beforeEach` is washing your hands before every meal; `beforeAll` is setting the table once, and again if someone knocks it over.
- **Demo:** Browser: customers table · IDE: describe block with the four hooks, each adding a step · Run: the report showing hook order, then the run with a failure.
- **Interview questions:** 1) In what order do `beforeAll`, `beforeEach`, the test, `afterEach` and `afterAll` run? 2) Is `beforeAll` guaranteed to run once per file? 3) When would you choose a fixture over a hook?
- **Sketchboard:** 1) A dinner timeline: table set once, hands washed before each of three meals, table cleared once.
- **Docs:** https://playwright.dev/docs/writing-tests · https://playwright.dev/docs/test-retries
- **VERIFY:** The research file does not state the order of hooks across nested `test.describe` blocks or of several hooks of the same kind; check the `test.beforeEach` API page before scripting that part.
- **Real on screen:** The Writing tests page at https://playwright.dev/docs/writing-tests, section on hooks, and the Retries page at https://playwright.dev/docs/test-retries, section on the worker process. Then Orderly /customers in a headed run, and the HTML report showing hook steps in order, then the failing run where beforeAll runs again in a new worker.
- **Story beat:** The customers tests keep repeating the same setup, and the growing suite needs hooks that run in a predictable order.

#### 14.2 `test.skip`, `test.fixme`, `test.fail`, `test.slow`
- **Type:** demo · **Length:** 6 min
- **Goal:** Pick the right built-in annotation and write its conditional form.
- **Why:** Commenting a test out hides it from the report. An annotation keeps it visible with a reason, and `test.fail` even tells you when the bug gets fixed.
- **Real example:** Orderly's kanban drag and drop: skipped on one browser with `test.skip(browserName === 'firefox', '...')`, a group-level callback form inside a describe, `test.fixme(isMobile, '...')` inside `beforeEach`, `test.fail` for a known defect, `test.slow` for the 5-second report.
- **Analogy:** Road signs: "closed", "under repair", "known pothole", "slow zone". The road is still on the map.
- **Demo:** Browser: kanban board and the slow dashboard · IDE: each annotation, then its conditional form · Run: the HTML report with skipped, expected-to-fail and slow tests.
- **Interview questions:** 1) What is the difference between `test.skip` and `test.fixme`? 2) What happens when a test marked `test.fail` passes? 3) What does `test.slow` do to the timeout?
- **Sketchboard:** 1) Four road signs on one road, each with a plain-English label and a small note card for the reason.
- **Docs:** https://playwright.dev/docs/test-annotations · https://playwright.dev/docs/release-notes
- **VERIFY:** The description-only form (`test.skip('Not implemented yet')`, 1.65 release notes) is not on the annotations guide page; confirm on the `test.skip` API page before showing it.
- **Real on screen:** The Annotations page at https://playwright.dev/docs/test-annotations, sections on focus, skip, fixme, fail and slow, and conditional skip. Then Orderly /tasks and the slow dashboard at /dashboard in the browser, and the HTML report filtered to skipped, expected-to-fail and slow tests.
- **Story beat:** Some Orderly tests are blocked by known bugs, and the team marks them honestly instead of commenting them out.

#### 14.3 Tags and `--grep`
- **Type:** demo · **Length:** 5 min
- **Goal:** Tag tests and run any slice of the suite by tag.
- **Why:** Separate folders for smoke and regression is the tempting way, but a test can only sit in one folder. A test can carry many tags.
- **Real example:** Orderly login and order form tests tagged with the details object, `{ tag: '@smoke' }` and an array of two tags. We run `--grep`, `--grep-invert` (short form `-G`), an OR pattern, and an AND pattern with lookaheads. Also `grep` in the config and per project.
- **Analogy:** Coloured sticky tabs on a folder: one page can have a red tab and a blue tab.
- **Demo:** Browser: login and order form · IDE: tags on a test and on a describe · Run: four filtered runs, tags visible in the report.
- **Interview questions:** 1) How do you run only smoke tests? 2) How do you run tests that have both of two tags? 3) What rule must a tag name follow?
- **Sketchboard:** 1) A folder of pages with coloured tabs; a hand pulls out only the pages with a red tab.
- **Docs:** https://playwright.dev/docs/test-annotations · https://playwright.dev/docs/test-cli
- **Real on screen:** The Annotations page at https://playwright.dev/docs/test-annotations, section on tag tests, and the --grep and --grep-invert rows on https://playwright.dev/docs/test-cli. Then Orderly /login and /orders/new in the browser, four filtered terminal runs, and the HTML report showing the tags on each test.
- **Story beat:** Orderly's suite is too big to run in full on every change, so the team tags a smoke slice it can run in minutes.

#### 14.4 Custom annotations: ticket and test-case ids
- **Type:** demo · **Length:** 5 min
- **Goal:** Attach your own metadata to a test, statically and at runtime.
- **Why:** Putting a ticket number in the test title is the tempting way; it breaks history when the title changes. An annotation is structured data that a reporter can read. We use it later for Jira and TestRail ids.
- **Real example:** An Orderly order test with `{ annotation: { type: 'issue', description: '...' } }`, an array of two annotations, and a runtime `test.info().annotations.push(...)` that records the Orderly version. A `type` starting with `_` is hidden from the HTML report.
- **Analogy:** A luggage tag: the suitcase is the same, the tag says where it belongs.
- **Demo:** Browser: order form · IDE: static annotation, then the runtime one · Run: HTML report showing the annotations, and the hidden one missing.
- **Interview questions:** 1) How do you link a test to a ticket? 2) What is the difference between a tag and an annotation? 3) How do you add an annotation while the test is running?
- **Sketchboard:** 1) A suitcase with two luggage tags, "ticket" and "test case", on a conveyor belt going to a report desk.
- **Docs:** https://playwright.dev/docs/test-annotations · https://playwright.dev/docs/api/class-testinfo
- **Real on screen:** The Annotations page at https://playwright.dev/docs/test-annotations, section on annotating tests, and the annotations property on https://playwright.dev/docs/api/class-testinfo. Then Orderly /orders/new in the browser and the HTML report showing the issue annotation, the runtime version annotation, and the hidden underscore one missing.
- **Story beat:** Orderly's bug tracker gets busy, and every test must point to its ticket without stuffing numbers into titles.

#### 14.5 `test.step`: make the report read like the scenario
- **Type:** demo · **Length:** 6 min
- **Goal:** Split a long test into named steps that show up in the report and the trace.
- **Why:** A failure that says "step: submit the order" is faster to read than a line number. Comments do the same job in the code but never reach the report.
- **Real example:** Create an order on Orderly in three steps: pick the customer, add products, submit. We add the 1.63 options `subtitle` and `params`, skip one step with `test.step.skip`, and hide helper noise with `box`.
- **Analogy:** Chapter headings in a book: the story is the same, but you can find your place.
- **Demo:** Browser: order form · IDE: wrap the three parts in `test.step` · Run: the report and trace viewer step tree, then a failure inside step two.
- **Interview questions:** 1) Why use `test.step` instead of comments? 2) How do steps help when a test fails on CI? 3) Can a step return a value to the test?
- **Sketchboard:** 1) A book open at a contents page with three chapters, one marked with a red bookmark for "failed here".
- **Docs:** https://playwright.dev/docs/api/class-test · https://playwright.dev/docs/api/class-teststepinfo · https://playwright.dev/docs/release-notes
- **VERIFY:** The research file confirms `test.step(title, body, { subtitle, params })`, `test.step.skip` and `TestStepInfo`; it does not list the `box` option or return values of `test.step`. Read the `test.step` API page before scripting.
- **Real on screen:** The test.step section of https://playwright.dev/docs/api/class-test and the TestStepInfo page at https://playwright.dev/docs/api/class-teststepinfo. Then Orderly /orders/new during the run, the HTML report step tree, and the trace viewer opened on the failure inside step two. The box option is shown only once the API page confirms it.
- **Story beat:** A failed order test on Orderly reads like a line number, and the team wants the report to tell the story instead.

#### 14.6 `testInfo`, attachments, `test.only` and `forbidOnly`
- **Type:** demo · **Length:** 6 min
- **Goal:** Read facts about the running test, attach evidence to the report and keep `test.only` out of CI.
- **Why:** `console.log` output is lost in a CI log. An attachment stays with the test. And one committed `test.only` silently turns a full suite into one test, which is why the config sets `forbidOnly: !!process.env.CI`.
- **Real example:** An Orderly CSV export test attaches the exported content with `testInfo.attach`, writes a file under `testInfo.outputPath()`, and reads `testInfo.title`, `testInfo.project`, `testInfo.retry`. Then a `test.only` is left in and the run uses `--forbid-only`.
- **Analogy:** `testInfo` is the clipboard on the end of a hospital bed: who, when, which attempt, and the notes clipped to it.
- **Demo:** Browser: customers CSV export · IDE: `testInfo` as the second test argument, the attachment, then `test.only` · Run: report with the attachment, then the failing `--forbid-only` run.
- **Interview questions:** 1) How do you attach a file or text to the report? 2) What does `forbidOnly` protect against? 3) How do you get a unique output path for a test?
- **Sketchboard:** 1) A clipboard on a hospital bed with a paper clipped on. 2) A gate guard stopping one runner wearing an "only me" shirt.
- **Docs:** https://playwright.dev/docs/api/class-testinfo · https://playwright.dev/docs/test-annotations · https://playwright.dev/docs/test-configuration
- **Real on screen:** The TestInfo page at https://playwright.dev/docs/api/class-testinfo, sections on attach and outputPath, and the forbidOnly option on https://playwright.dev/docs/test-configuration. Then the CSV export on Orderly /customers, the HTML report with the attachment, and the failing terminal run with --forbid-only.
- **Story beat:** Someone commits a focused test and Orderly's suite quietly shrinks to one test, so the team builds a gate against it.

#### 14.7 Interview corner: Organising tests
- **Type:** interview · **Length:** 5 min
- **Goal:** Explain hooks, annotations, tags and steps as answers to questions.
- **Why:** These questions test whether you have kept a large suite readable, not whether you know syntax.
- **Real example:** Answers refer to the Orderly customers, order and kanban tests from this section.
- **Analogy:** Labelling the boxes before a house move, so anyone can find the kettle.
- **Demo:** none
- **Interview questions:** 1) `test.skip`, `test.fixme` and `test.fail`: when do you use each? 2) How do you run only smoke tests for one feature? 3) Your CI ran one test instead of five hundred. What happened and how do you prevent it?
- **Sketchboard:** 1) Moving boxes with clear labels on a shelf, one unlabelled box with a question mark.
- **Docs:** https://playwright.dev/docs/test-annotations · https://playwright.dev/docs/api/class-test · https://playwright.dev/docs/api/class-testinfo
- **Real on screen:** Each answer is a short clip from the section: the Annotations page at https://playwright.dev/docs/test-annotations, the HTML report with tags, skipped and flaky labels, the step tree in the trace viewer, and the failing --forbid-only run in the terminal. Orderly /customers, /orders/new and /tasks appear as the scenes behind each answer.
- **Story beat:** Orderly's suite has grown into hundreds of tests, and the learner explains how anyone can still find their way around it.

### Section 15: Fixtures  (10 lectures, about 56 min)
The learner understands fixtures well enough to write their own, which is the base of the framework built later. By the end Orderly has a fixtures file with a page object fixture, a worker-scoped workspace, an automatic fixture and typed options.

#### 15.1 Why fixtures beat hooks
- **Type:** concept · **Length:** 5 min
- **Goal:** Give the reasons the docs list for fixtures over `beforeEach` and `afterEach`.
- **Why:** Hooks are the familiar tool, so people keep adding to them. Fixtures keep setup and teardown in one place, are reusable across files, are created on demand, compose with each other and remove the need to group tests by setup.
- **Real example:** Three Orderly spec files each start with the same `beforeEach` that opens the customers page and an `afterEach` that cleans up. One fixture replaces all three pairs, and only tests that ask for it pay for it.
- **Analogy:** Hooks are a set menu served to the whole table; fixtures are ordering only the dishes you want.
- **Demo:** none
- **Interview questions:** 1) Name three advantages of fixtures over hooks. 2) What does "on demand" mean for a fixture? 3) When is a hook still fine?
- **Sketchboard:** 1) A table where everyone gets the same set menu, next to a table where each person has only the plates they ordered.
- **3D scene (Three.js):** A test block rides a conveyor. Tools labelled "page", "user" and "data" lower into place before it runs and lift away after, while a tangled pile labelled "shared hooks" fades out.
- **Docs:** https://playwright.dev/docs/test-fixtures
- **Real on screen:** The Fixtures page at https://playwright.dev/docs/test-fixtures, section listing why fixtures beat hooks (encapsulation, reusability, on demand, composable, flexible). Then the three Orderly spec files with their repeated beforeEach blocks in the IDE, and a Mermaid diagram of the replacing fixture drawn from the repo's fixtures file.
- **Story beat:** Three Orderly spec files copy the same setup, and the team looks for a better way before the suite doubles.

#### 15.2 The built-in fixtures
- **Type:** demo · **Length:** 4 min
- **Goal:** Name the built-in fixtures and say which are per test and which are shared.
- **Why:** You have used `{ page }` since the first test. Knowing it is a fixture, and that `browser` is shared across tests while `context`, `page` and `request` are isolated per test, explains test isolation.
- **Real example:** One Orderly test asks for `page`, another for `request` only and never opens a browser page, a third for `browserName` to branch on the browser.
- **Analogy:** A hotel: the building is shared, your room and key card are yours alone.
- **Demo:** Browser: Orderly login, and no browser window for the `request` test · IDE: destructure `page`, `context`, `browser`, `browserName`, `request` · Run: trace showing a fresh context per test.
- **Interview questions:** 1) List the built-in fixtures. 2) Which built-in fixture is shared between tests? 3) What type is the `request` fixture?
- **Sketchboard:** 1) A hotel building labelled Browser with separate rooms labelled Context, each with one guest labelled Page.
- **Docs:** https://playwright.dev/docs/test-fixtures · https://playwright.dev/docs/api/class-fixtures
- **Real on screen:** The Fixtures page at https://playwright.dev/docs/test-fixtures, section on built-in fixtures, and the Fixtures class at https://playwright.dev/docs/api/class-fixtures. Then Orderly /login in a headed run, the request-only test with no browser window, and the trace viewer showing a fresh context for each test.
- **Story beat:** The learner realises the page they have used since day one at Orderly was a fixture all along.

#### 15.3 Your first custom fixture and the `use` callback
- **Type:** demo · **Length:** 7 min
- **Goal:** Write a fixture with `test.extend` and explain what `await use(...)` does.
- **Why:** Competing courses show the `use` line without explaining it, and reviewers complain. Everything before `await use(value)` is setup, the test runs while the fixture waits at that line, everything after is teardown.
- **Real example:** A `customersPage` fixture for Orderly: open the customers table, hand it to the test with `use`, then clean up what the test created. We re-export `expect` and import `test` from our own file.
- **Analogy:** A waiter brings the plate, stands back while you eat, then clears the table. `use` is the moment the plate is on the table.
- **Demo:** Browser: customers table · IDE: `base.extend`, the fixture function, a log line before and after `use` · Run: output order proving setup, test, teardown.
- **Interview questions:** 1) What happens at `await use(value)`? 2) Where does fixture teardown code go? 3) Why import `test` from your own fixtures file?
- **Sketchboard:** 1) Three panels: waiter brings plate, waiter waits while guest eats, waiter clears table, labelled Setup, Test runs, Teardown.
- **3D scene (Three.js):** A timeline split into bands labelled "setup", "test" and "teardown". A fixture block hands a glowing object across to the test band and takes it back at the end.
- **Docs:** https://playwright.dev/docs/test-fixtures
- **Real on screen:** The Fixtures page at https://playwright.dev/docs/test-fixtures, section on creating a fixture and the use call. Then Orderly /customers in the browser and the terminal log printing the lines before use, inside the test and after use, in that order.
- **Story beat:** Opening the customers table by hand in every Orderly test ends today, with the team's first custom fixture.

#### 15.4 Setup and teardown order
- **Type:** demo · **Length:** 6 min
- **Goal:** Predict the order in which fixtures and hooks start and stop.
- **Why:** When teardown deletes data another fixture still needs, the cause is order. The rules are short: dependencies set up first and torn down last, and a fixture nobody asks for never runs.
- **Real example:** Orderly fixtures `workspace`, `customer` (needs `workspace`) and `customersPage` (needs `customer`), plus a `beforeEach`. Each logs a line. We remove `customersPage` from a test and see it is not created.
- **Analogy:** Getting dressed: socks before shoes, and shoes come off before socks.
- **Demo:** Browser: customers page · IDE: three chained fixtures and one hook · Run: terminal log read top to bottom against the rules.
- **Interview questions:** 1) If fixture A depends on fixture B, which is torn down first? 2) What does "lazy" mean for non-automatic fixtures? 3) When is a worker-scoped fixture torn down?
- **Sketchboard:** 1) A person putting on socks, shoes, coat, then the reverse order in a second row.
- **3D scene (Three.js):** Nested rings labelled "worker fixture", "test fixture" and "test" open from the outside in along a timeline, then close in reverse order, showing setup going in and teardown coming out.
- **Docs:** https://playwright.dev/docs/test-fixtures
- **Real on screen:** The Fixtures page at https://playwright.dev/docs/test-fixtures, section on execution order. Then Orderly /customers in the browser, the terminal log of the three chained fixtures and the hook read top to bottom, and a Mermaid dependency graph of workspace, customer and customersPage drawn from the repo's fixtures file.
- **Story beat:** An Orderly teardown deletes data another fixture still needs, and the team learns the order rules that explain it.

#### 15.5 Worker-scoped fixtures
- **Type:** demo · **Length:** 6 min
- **Goal:** Write a fixture that is created once per worker and shared by that worker's tests.
- **Why:** Signing up a new account before every test is slow. Sharing one account between all workers causes collisions. One per worker is the middle path.
- **Real example:** A worker-scoped `workspace` fixture that signs up an Orderly workspace named with `workerInfo.workerIndex`, using the tuple syntax with `{ scope: 'worker' }` and the second generic of `base.extend`. A worker fixture gets its own timeout equal to the test timeout.
- **Analogy:** Each checkout lane in a shop has its own till; cashiers do not share one drawer.
- **Demo:** Browser: two Orderly workspaces side by side · IDE: the worker fixture and its types · Run: two workers, each test logging its workspace name.
- **Interview questions:** 1) What is the difference between test scope and worker scope? 2) How do you give each worker its own data? 3) Can a worker-scoped fixture depend on `page`?
- **Sketchboard:** 1) Three checkout lanes, each with its own till and its own queue of customers.
- **3D scene (Three.js):** Four worker lanes run side by side. One block labelled "worker fixture" sits at the start of each lane and serves every test that passes, while small per-test blocks appear and vanish.
- **Docs:** https://playwright.dev/docs/test-fixtures · https://playwright.dev/docs/api/class-workerinfo
- **VERIFY:** The research file shows a worker fixture depending on `browser`; it does not state the rule that worker fixtures cannot use test-scoped fixtures. Confirm before using question 3.
- **Real on screen:** The Fixtures page at https://playwright.dev/docs/test-fixtures, section on worker-scoped fixtures, and workerIndex on https://playwright.dev/docs/api/class-workerinfo. Then two Orderly workspaces signed in side by side, and the terminal run with two workers, each test logging its own workspace name.
- **Story beat:** Parallel Orderly tests collide in one shared account, so each worker gets a workspace of its own.

#### 15.6 Automatic fixtures
- **Type:** demo · **Length:** 5 min
- **Goal:** Write a fixture that runs for every test without being asked for.
- **Why:** A "global `beforeEach`" pasted into every file is the tempting way. `{ auto: true }` gives the same effect once; with `{ scope: 'worker', auto: true }` it is a global `beforeAll`.
- **Real example:** An automatic fixture for Orderly's "broken" page that collects browser console errors and attaches them only when `testInfo.status !== testInfo.expectedStatus`.
- **Analogy:** A smoke detector: you never switch it on for a particular meal, it is simply always there.
- **Demo:** Browser: the broken page with console errors · IDE: the auto fixture with `testInfo.outputPath` and an attachment · Run: a passing test with no attachment, a failing one with the log attached.
- **Interview questions:** 1) How do you run setup for every test without a hook in every file? 2) When do automatic worker fixtures run relative to `beforeAll`? 3) Why attach logs only on failure?
- **Sketchboard:** 1) A kitchen with a smoke detector on the ceiling, quiet over one pan and ringing over a burning one.
- **3D scene (Three.js):** Every test block that rolls onto the stage passes under an arch labelled "automatic fixture", which stamps it with a glow whether or not the test asked for it.
- **Docs:** https://playwright.dev/docs/test-fixtures
- **Real on screen:** The Fixtures page at https://playwright.dev/docs/test-fixtures, section on automatic fixtures. Then Orderly /playground/broken with the DevTools Console panel showing its console.error and console.warn lines, and the HTML report where only the failing test carries the attached log.
- **Story beat:** Console errors on Orderly pages go unnoticed, so the team adds a fixture that watches every test without being asked.

#### 15.7 Option fixtures and overriding built-ins
- **Type:** demo · **Length:** 6 min
- **Goal:** Add a typed option that the config can set, and override a built-in fixture.
- **Why:** Reading `process.env` inside tests works but is untyped and invisible. An option fixture, `[value, { option: true }]`, appears in the config with autocomplete through `defineConfig<MyOptions>`.
- **Real example:** A `defaultRole` option for Orderly set per project, consumed by an overridden `page` fixture that opens the app before each test. Array option values must be wrapped. Since 1.60 the runner errors when the config overrides a fixture that is not an option.
- **Analogy:** A coffee machine with a strength dial: the machine is the same, the dial is set per kitchen.
- **Demo:** Browser: Orderly opened automatically by the overridden `page` · IDE: the option, the typed config, the override · Run: two projects with different option values.
- **Interview questions:** 1) What is an option fixture? 2) How do you make every test start on a given page without a hook? 3) What happens if the config sets a fixture that is not declared as an option?
- **Sketchboard:** 1) Two identical coffee machines in two kitchens, dials set to different strengths.
- **Docs:** https://playwright.dev/docs/test-fixtures · https://playwright.dev/docs/test-parameterize · https://playwright.dev/docs/release-notes
- **Real on screen:** The Fixtures page at https://playwright.dev/docs/test-fixtures, section on fixture options, and the project options section of https://playwright.dev/docs/test-parameterize. Then Orderly opened automatically by the overridden page fixture, and the HTML report with the two projects carrying different option values.
- **Story beat:** Orderly's staff roles differ by project, and the team makes the role a typed setting instead of a stray environment variable.

#### 15.8 Fixture `timeout`, `box` and `title`
- **Type:** demo · **Length:** 5 min
- **Goal:** Tune how a fixture is timed and how it appears in reports.
- **Why:** A slow fixture eats the test's 30 seconds, because by default a fixture shares the test timeout. Raising the whole test timeout hides slow tests; a fixture `timeout` fixes only the slow part.
- **Real example:** The Orderly `workspace` worker fixture gets `{ timeout: 60000 }`. A noisy helper fixture is hidden with `{ box: true }`, another uses `box: 'self'` to keep its inner steps, and a third gets a readable `{ title: '...' }`.
- **Analogy:** A film's credits: some crew are listed by name, some under a nicer job title, some not at all.
- **Demo:** Browser: Orderly sign-up · IDE: the three tuple options · Run: trace and report before and after, showing hidden and renamed fixture steps.
- **Interview questions:** 1) Does a fixture have its own timeout by default? 2) What is the difference between `box: true` and `box: 'self'`? 3) Why not just raise the test timeout?
- **Sketchboard:** 1) A film credits screen with three rows: a name shown, a name replaced by a title, a blank row.
- **Docs:** https://playwright.dev/docs/test-fixtures · https://playwright.dev/docs/test-timeouts
- **Real on screen:** The Fixtures page at https://playwright.dev/docs/test-fixtures, sections on fixture timeout, box and title, and the fixture timeout row on https://playwright.dev/docs/test-timeouts. Then the Orderly /signup page in the browser, and the trace viewer and HTML report before and after, showing hidden and renamed fixture steps.
- **Story beat:** Workspace sign-up slows Orderly's tests, and the team gives only that fixture more time and tidies the noisy report.

#### 15.9 `mergeTests` and page objects as fixtures
- **Type:** demo · **Length:** 6 min
- **Goal:** Combine fixture sets from several files and deliver page objects through fixtures.
- **Why:** `new CustomersPage(page)` at the top of every test is the tempting way. A fixture builds the page object once per test, on demand. One giant fixtures file is the other trap; `mergeTests` keeps them in modules.
- **Real example:** Orderly gets a UI fixtures module and a data fixtures module, joined with `mergeTests`. The page object assigns its locators inside the constructor, because since 1.65 a field initializer that reads a constructor parameter property throws.
- **Analogy:** Lego sets from two boxes clicked together into one model.
- **Demo:** Browser: customers and orders pages · IDE: two fixture modules, `mergeTests`, the page object constructor · Run: a test that asks for one fixture from each module.
- **Interview questions:** 1) How do you combine fixtures from several modules? 2) Why provide page objects as fixtures? 3) Why can a page object written in an older style break on Playwright 1.65?
- **Sketchboard:** 1) Two small Lego boxes poured together into one finished model.
- **3D scene (Three.js):** Two stacks of tool trays labelled "pages" and "data" slide together and lock into one stack labelled "merged fixtures", then a test block draws tools from it.
- **Docs:** https://playwright.dev/docs/test-fixtures · https://playwright.dev/docs/pom · https://playwright.dev/docs/test-typescript
- **Real on screen:** The merge section of https://playwright.dev/docs/test-fixtures and the Page object models page at https://playwright.dev/docs/pom. Then Orderly /customers and /orders in the browser, and a UML class diagram of the CustomersPage page object plus the two fixture modules joined by mergeTests, drawn from the repo files and shown beside them in the IDE.
- **Story beat:** Orderly's fixtures file is turning into a giant, so the team splits it into modules that click back together.

#### 15.10 Interview corner: Fixtures
- **Type:** interview · **Length:** 6 min
- **Goal:** Explain fixtures from first principles in an interview.
- **Why:** Fixtures are the most asked Playwright Test topic for senior roles, and the one most often answered with "it is like `beforeEach`".
- **Real example:** Answers use the Orderly fixtures file from this section.
- **Analogy:** Explaining how a restaurant kitchen works to someone who has only ever eaten in the dining room.
- **Demo:** none
- **Interview questions:** 1) What is a fixture and what does the `use` callback do? 2) Test scope, worker scope, automatic: give one use for each. 3) How would you share a logged-in page object across fifty spec files?
- **Sketchboard:** 1) A restaurant cut in half: dining room in front, kitchen behind, plates passing through a hatch labelled "use".
- **Docs:** https://playwright.dev/docs/test-fixtures
- **Real on screen:** Each answer is a short real clip: the Fixtures page at https://playwright.dev/docs/test-fixtures, the terminal log showing setup, test and teardown order, two worker workspaces on Orderly, and a Mermaid diagram of the Orderly fixtures drawn from the repo's fixtures files.
- **Story beat:** A senior interviewer asks how Orderly's suite shares a signed-in page across fifty files, and the learner explains fixtures from scratch.

### Section 16: Projects, browsers and emulation  (8 lectures, about 45 min)
The learner runs one suite under many configurations without copying tests. By the end Orderly runs on three engines, two mobile devices, a German locale and two environments, with setup and teardown projects.

#### 16.1 What a project is
- **Type:** concept · **Length:** 5 min
- **Goal:** Define a project and say what it can change.
- **Why:** Copying a spec file per browser is the tempting way. A project is a logical group of tests that run with the same configuration, so one test file runs many times with different settings.
- **Real example:** The Orderly order form test runs under a desktop project, a mobile project and a German project, and the report lists it three times with the project name in front.
- **Analogy:** One play performed in three theatres: same script, different stage.
- **Demo:** none
- **Interview questions:** 1) What is a project in Playwright Test? 2) Name four things a project can override. 3) How many times does a test run if three projects match it?
- **Sketchboard:** 1) One script page with three arrows to three different stages.
- **3D scene (Three.js):** One set of test blocks is copied onto three platforms, each wearing a settings badge labelled "desktop", "mobile" or "dark mode", and all three platforms run together.
- **Docs:** https://playwright.dev/docs/test-projects · https://playwright.dev/docs/api/class-testproject
- **Real on screen:** The Projects page at https://playwright.dev/docs/test-projects, section on configuring projects, and the TestProject properties at https://playwright.dev/docs/api/class-testproject. Then a real HTML report listing the Orderly /orders/new test three times, once per project name.
- **Story beat:** Orderly's customers use laptops, phones and German settings, so one test must run in several setups without copies.

#### 16.2 Cross-browser runs: Chromium, Firefox, WebKit
- **Type:** demo · **Length:** 5 min
- **Goal:** Run the suite on all three engines and on one of them.
- **Why:** Testing only on Chromium is the tempting way. WebKit is the closest you get to Safari on any machine, and each engine finds different bugs.
- **Real example:** Orderly date pickers under `devices['Desktop Chrome']`, `devices['Desktop Firefox']`, `devices['Desktop Safari']`. We install one browser with `npx playwright install webkit`, run all, then `--project=firefox`. Firefox and WebKit here are Playwright builds, not branded Firefox or Safari.
- **Analogy:** Trying the same key in three different locks.
- **Demo:** Browser: the date picker in three engines side by side · IDE: the `projects` array · Run: terminal summary per project and the report filter.
- **Interview questions:** 1) How do you run tests only on Firefox? 2) Can Playwright drive the installed Safari? 3) Why must browsers be reinstalled after a Playwright update?
- **Sketchboard:** 1) One key and three locks labelled with the three engine names.
- **3D scene (Three.js):** One stack of tests fans out into three browser blocks labelled "Chromium", "Firefox" and "WebKit", each lighting green or red on its own as results stream back.
- **Docs:** https://playwright.dev/docs/test-projects · https://playwright.dev/docs/browsers
- **Real on screen:** The Projects page at https://playwright.dev/docs/test-projects, section on configuring projects for multiple browsers, and https://playwright.dev/docs/browsers. Then the Orderly date picker on /orders/new in Chromium, Firefox and WebKit side by side, and the terminal summary per project plus the report's project filter.
- **Story beat:** An Orderly customer reports a date picker bug in Safari, and the suite learns to run on three engines.

#### 16.3 Branded channels, Chrome for Testing and the headless shell
- **Type:** concept · **Length:** 6 min
- **Goal:** Explain which Chromium binary runs your tests and when to pick a branded channel.
- **Why:** "Playwright uses Chromium" is no longer the whole story. Since 1.57 it runs Chrome for Testing builds: `chrome` headed and `chrome-headless-shell` headless. `channel: 'chromium'` opts in to the new headless mode. Branded `chrome` and `msedge` are for regression on the real browser, media codecs and company policy.
- **Real example:** Orderly's CI installs only the shell with `--only-shell`; a separate Edge project uses `devices['Desktop Edge']` with `channel: 'msedge'`.
- **Analogy:** A car maker's test-track model against the one in the showroom: same design, different purpose.
- **Demo:** none
- **Interview questions:** 1) What is the difference between Chromium, Chrome for Testing and Google Chrome? 2) What is the headless shell? 3) When would you add a `channel: 'msedge'` project?
- **Sketchboard:** 1) Three cars: test-track car, a stripped version with no windows labelled "headless", showroom car with a brand badge.
- **Docs:** https://playwright.dev/docs/browsers · https://playwright.dev/docs/release-notes
- **VERIFY:** The Browsers page still says "open source Chromium builds" while the 1.57 notes say Chrome for Testing. Re-read both before scripting and teach it as the research file advises.
- **Real on screen:** The Browsers page at https://playwright.dev/docs/browsers, sections on Chromium and Google Chrome and Microsoft Edge, then the 1.57 entry on https://playwright.dev/docs/release-notes. Then the terminal running npx playwright install --list. Wording about Chrome for Testing follows whatever both pages say on recording day.
- **Story beat:** Orderly's office runs Edge, and the team needs to know which Chromium its tests actually use.

#### 16.4 Devices and mobile emulation
- **Type:** demo · **Length:** 6 min
- **Goal:** Run tests against a phone profile and know what emulation does and does not give you.
- **Why:** Resizing the window by hand is the tempting way. A device descriptor also sets user agent, `isMobile`, touch and scale factor, so the app serves its real mobile layout.
- **Real example:** Orderly's responsive layout under `devices['Pixel 5']` and `devices['iPhone 12']`: the sidebar becomes a hamburger menu and the table becomes cards. We set `viewport` after spreading the device, and note that since 1.64 descriptors forward `screen`.
- **Analogy:** A flight simulator: real controls and real reactions, but you never leave the ground.
- **Demo:** Browser: Orderly in desktop and phone layout · IDE: two mobile projects and a `viewport` override · Run: UI mode with the mobile projects and a touch-only action.
- **Interview questions:** 1) What does a device descriptor set? 2) Is mobile emulation the same as a real device? 3) Why must `viewport` come after the spread device?
- **Sketchboard:** 1) A pilot in a flight simulator cabin with a blank screen. 2) One page drawn wide with a sidebar and narrow with a menu button.
- **3D scene (Three.js):** A desktop-sized glass box shrinks and turns into a phone-sized box as badges labelled "small screen", "touch" and "sharp pixels" snap onto it, and the page inside reflows to fit.
- **Docs:** https://playwright.dev/docs/emulation · https://playwright.dev/docs/test-projects
- **Real on screen:** The Emulation page at https://playwright.dev/docs/emulation, section on devices, and the Projects page at https://playwright.dev/docs/test-projects. Then the planned Orderly responsive layout in desktop and phone sizes, with DevTools device toolbar beside it, and UI mode running the two mobile projects.
- **Story beat:** Orderly's staff start checking orders on their phones, and the suite must see the mobile layout they see.

#### 16.5 Locale, time zone, geolocation, permissions and colour scheme
- **Type:** demo · **Length:** 6 min
- **Goal:** Emulate where and how the user sits, per project or per test.
- **Why:** Changing your laptop's settings is the tempting way and not repeatable. These are context options, so they are isolated per test.
- **Real example:** Orderly i18n page with `locale` and `timezoneId` (the "due in 3 days" labels), "nearest warehouse" with `geolocation` plus `permissions: ['geolocation']`, dark mode with `colorScheme`, and `reducedMotion`. `timezoneId` affects the browser only; the runner's own time zone is the `TZ` environment variable.
- **Analogy:** A film set: the same room becomes Berlin at night by changing the lights and the clock on the wall.
- **Demo:** Browser: the same Orderly page as a German user at night, then near another warehouse · IDE: options in a project and in `test.use` · Run: UI mode, both projects.
- **Interview questions:** 1) How do you test a page in another language and time zone? 2) Why does `geolocation` alone not work? 3) Does `timezoneId` change the time zone of your test code?
- **Sketchboard:** 1) A film set room with a swappable window view, a wall clock and a light switch.
- **Docs:** https://playwright.dev/docs/emulation · https://playwright.dev/docs/test-use-options
- **Real on screen:** The Emulation page at https://playwright.dev/docs/emulation, sections on locale and timezone, permissions, geolocation and color scheme. Then Orderly /orders with its relative due dates as a German user, and DevTools Rendering panel set to dark color scheme for comparison, then UI mode running both projects.
- **Story beat:** Orderly ships to another time zone, and due-date labels must read right for a German user at night.

#### 16.6 Project dependencies and teardown
- **Type:** demo · **Length:** 6 min
- **Goal:** Make one project run before others and another run after them.
- **Why:** `globalSetup` is the older way. A setup project is a normal test, so it appears in the report, records a trace and can use fixtures. The docs call project dependencies "the recommended approach".
- **Real example:** An Orderly `setup` project seeds a named scenario with `POST /api/test/seed`; browser projects list it in `dependencies`; its `teardown` project removes the workspace with `DELETE /api/test/workspace`. We fail setup and see dependents not run, then use `--no-deps`.
- **Analogy:** A relay race: the next runner starts only when the baton arrives.
- **Demo:** Browser: the seeded Orderly data · IDE: setup, dependent and teardown projects · Run: report with the setup test listed first, then the failed-setup run.
- **Interview questions:** 1) What happens to dependent projects when a setup project fails? 2) When does a teardown project run? 3) Give two things a setup project can do that `globalSetup` cannot.
- **Sketchboard:** 1) A relay race with three runners: Setup hands a baton to Tests, who hands it to Cleanup.
- **3D scene (Three.js):** A chain of platforms: "setup" must turn green before the main "tests" platforms light up, and "teardown" glows last. A red setup stops the whole chain.
- **Docs:** https://playwright.dev/docs/test-projects · https://playwright.dev/docs/test-global-setup-teardown
- **Real on screen:** The Projects page at https://playwright.dev/docs/test-projects, section on dependencies and teardown, and https://playwright.dev/docs/test-global-setup-teardown. Then the seeded Orderly data in /customers, the HTML report with the setup test first, and the failed-setup run where dependents do not run.
- **Story beat:** Every Orderly run needs seeded data first and cleanup last, and the team wires them in as projects.

#### 16.7 `default: false`, `--project` and environments as projects
- **Type:** demo · **Length:** 6 min
- **Goal:** Model environments as projects and keep some projects out of the normal run.
- **Why:** A separate config file per environment drifts apart. Projects with their own `baseURL` and `retries` keep one config. Since 1.64 `default: false` keeps a project out of a plain run, so "all projects run by default" is no longer always true.
- **Real example:** Orderly `local` and `staging` projects with different `baseURL` and `retries`, a smoke project split with `testMatch`, and a slow visual project with `default: false`. We run a plain `npx playwright test`, then `--project="*"`, then a wildcard name.
- **Analogy:** A light switch panel: most lights come on with the main switch, one only when you flip it yourself.
- **Demo:** Browser: Orderly on two base URLs · IDE: the environment projects and `default: false` · Run: three runs with `--list` to compare what is selected.
- **Interview questions:** 1) How do you run the same tests against staging and production? 2) What does `default: false` do? 3) How do you run every project, including non-default ones?
- **Sketchboard:** 1) A switch panel with a main switch for three lamps and a separate switch for a fourth.
- **Docs:** https://playwright.dev/docs/test-projects · https://playwright.dev/docs/api/class-testproject · https://playwright.dev/docs/release-notes
- **VERIFY:** `default: false` and `--project="*"` come from the 1.64 release notes; the test-projects guide does not mention them. Confirm behaviour on the TestProject API page and in a real run.
- **Real on screen:** The Projects page at https://playwright.dev/docs/test-projects, sections on environments, and the TestProject page at https://playwright.dev/docs/api/class-testproject. Then Orderly on two base URLs, and three terminal runs with --list compared. default false is shown only after the TestProject page and a real run confirm it.
- **Story beat:** Orderly now has local and staging environments, and the slow visual project should not run on every push.

#### 16.8 Interview corner: Projects, browsers and emulation
- **Type:** interview · **Length:** 5 min
- **Goal:** Answer cross-browser and emulation questions with precise terms.
- **Why:** "We test on Chrome and Safari" is where interviewers start digging. The honest answer names engines, channels and the limits of emulation.
- **Real example:** Answers use the Orderly projects from this section.
- **Analogy:** A travel agent explaining which trips are real flights and which are simulator sessions.
- **Demo:** none
- **Interview questions:** 1) How does your suite cover Safari and mobile? 2) Setup project or `globalSetup`, and why? 3) Which browser binary runs when you run headless Chromium today?
- **Sketchboard:** 1) A travel desk with two boards: "real flights" and "simulator sessions".
- **Docs:** https://playwright.dev/docs/test-projects · https://playwright.dev/docs/browsers · https://playwright.dev/docs/emulation
- **Real on screen:** Each answer cuts to a real clip from the section: https://playwright.dev/docs/browsers, the Orderly date picker in three engines, the phone layout in UI mode, and the report with the setup project listed first. A Mermaid diagram of the Orderly projects and their dependencies drawn from the repo's playwright.config.ts.
- **Story beat:** A hiring manager asks how Orderly is covered on Safari and phones, and the learner answers with engines, channels and limits.

### Section 17: Isolation, parallelism and locks  (7 lectures, about 38 min)
The learner can explain what runs at the same time as what, and keep parallel tests from stepping on each other. By the end the Orderly suite runs fully parallel, with locks around the few shared resources.

#### 17.1 Browser contexts: the unit of isolation
- **Type:** concept · **Length:** 5 min
- **Goal:** Explain why one test cannot see another test's cookies or storage.
- **Why:** There are two strategies: clean up between tests, or start from scratch. Cleaning up is the tempting one and always misses something. Playwright starts from scratch: every test gets its own `BrowserContext`, an incognito-like profile.
- **Real example:** One Orderly test sets a dark-mode preference in local storage and accepts the cookie banner. The next test sees the banner again and the default theme.
- **Analogy:** A fresh hotel room for every guest, instead of tidying the same room between guests.
- **Demo:** none
- **Interview questions:** 1) What is a browser context? 2) What is isolated per context? 3) Why is a new context better than clearing cookies in `afterEach`?
- **Sketchboard:** 1) A row of identical clean hotel rooms, one guest per room, inside one building labelled Browser.
- **3D scene (Three.js):** One large browser block opens into several sealed glass rooms labelled "context", each with its own cookie jar and storage shelf. A cookie dropped in one room never appears in another.
- **Docs:** https://playwright.dev/docs/browser-contexts
- **Real on screen:** The Browser contexts page at https://playwright.dev/docs/browser-contexts, section on test isolation. Then Orderly in two contexts with the DevTools Application panel open on Cookies and Local storage: one has the dark-mode preference, the other is empty. The trace viewer then shows a fresh context per test.
- **Story beat:** An Orderly test leaves a theme setting behind, and the team sees why every test starts in a fresh room.

#### 17.2 Workers are operating-system processes
- **Type:** concept · **Length:** 5 min
- **Goal:** Describe the worker model and its consequences.
- **Why:** A module-level variable shared between tests is the tempting shortcut. Workers are separate OS processes, each with its own browser, and they cannot talk to each other, so that variable is a different one in every worker.
- **Real example:** A counter at the top of an Orderly spec file prints different values in different workers. We read `--workers`, the `50%` default, `workers` in config, and note that a worker is always shut down after a test failure.
- **Analogy:** Separate kitchens in separate buildings: a note on one fridge is not on the others.
- **Demo:** none
- **Interview questions:** 1) What is a worker? 2) Can two workers share an in-memory variable? 3) What is the default number of workers?
- **Sketchboard:** 1) Three separate kitchen buildings, each with a cook and its own fridge note, no doors between them.
- **3D scene (Three.js):** A machine block splits into four separate towers labelled "worker 1" to "worker 4", each with its own browser inside, and test cards drop into whichever tower is free.
- **Docs:** https://playwright.dev/docs/test-parallel · https://playwright.dev/docs/test-retries
- **Real on screen:** The Parallelism page at https://playwright.dev/docs/test-parallel, section on worker processes, and the worker section of https://playwright.dev/docs/test-retries. Then the terminal run of an Orderly spec where a module-level counter prints different values in different workers, with the worker count in the run summary.
- **Story beat:** The suite must finish fast now, and the team learns what a worker really is before splitting the work.

#### 17.3 Files in parallel, tests in order, and `fullyParallel`
- **Type:** demo · **Length:** 5 min
- **Goal:** Predict what runs in parallel by default and switch on full parallelism.
- **Why:** By default test files run in parallel and tests inside a file run in order in one worker. One huge file is therefore one slow queue. `fullyParallel: true` removes the difference.
- **Real example:** An Orderly spec with eight customers-table tests runs in one worker, then across workers with `fullyParallel`. In parallel mode each test runs `beforeAll` for itself, and we watch that happen.
- **Analogy:** Supermarket checkouts: by default each family queues at one till; fully parallel sends every shopper to any free till.
- **Demo:** Browser: customers table · IDE: `fullyParallel` in the config and per project · Run: the two runs with duration and worker index side by side.
- **Interview questions:** 1) What runs in parallel by default? 2) What changes with `fullyParallel: true`? 3) What happens to `beforeAll` when tests in a file run in parallel?
- **Sketchboard:** 1) Left: families each queueing at their own till. Right: single shoppers spread over all tills.
- **3D scene (Three.js):** Files are dealt as card stacks into worker lanes and run in order inside each stack. Then a switch labelled "fully parallel" flips and single cards scatter across all lanes.
- **Docs:** https://playwright.dev/docs/test-parallel
- **Real on screen:** The Parallelism page at https://playwright.dev/docs/test-parallel, sections on parallelize tests in a single file and fullyParallel. Then Orderly /customers in the browser, and two HTML reports side by side, one before and one after fullyParallel, with durations and worker indexes.
- **Story beat:** One big Orderly customers file runs as a slow queue, and the team spreads its tests across all workers.

#### 17.4 `test.describe.configure` modes, and why serial is not recommended
- **Type:** demo · **Length:** 6 min
- **Goal:** Set `parallel`, `default` and `serial` mode for a group and explain the cost of serial.
- **Why:** Chaining tests (create, then edit, then delete) feels natural. In serial mode one failure skips the rest and the whole group is retried together. The docs say "Using serial is not recommended". `test.describe.serial` and `test.describe.parallel` are deprecated; use `test.describe.configure({ mode })`.
- **Real example:** An Orderly customer create, edit, delete chain in serial mode with a failing middle test. Then the same checks rewritten as independent tests that each seed their own customer.
- **Analogy:** Fairy lights wired in series: one dead bulb and the whole string goes dark.
- **Demo:** Browser: customer form · IDE: the serial group, then the independent version · Run: report with skipped followers, then all independent results.
- **Interview questions:** 1) What does serial mode do when a test fails? 2) Why is serial mode discouraged? 3) How do you opt one file out of `fullyParallel`?
- **Sketchboard:** 1) A dark string of fairy lights with one broken bulb, above a row of separate lamps with one off and the rest on.
- **3D scene (Three.js):** Three lanes show three modes: "default" with cards in order, "parallel" with cards spread out, and "serial", where one red card stops the rest of its chain.
- **Docs:** https://playwright.dev/docs/test-parallel · https://playwright.dev/docs/test-retries · https://playwright.dev/docs/api/class-test
- **Real on screen:** The Parallelism page at https://playwright.dev/docs/test-parallel, section on serial mode and its not-recommended note, plus describe.configure on https://playwright.dev/docs/api/class-test. Then Orderly /customers/new, the HTML report with skipped followers in serial mode, and the independent version all green.
- **Story beat:** Orderly's create, edit and delete chain breaks all at once, so the team rewrites it as independent tests.

#### 17.5 Test locks and `-exclusive-`
- **Type:** demo · **Length:** 6 min
- **Goal:** Stop specific tests from running at the same time without slowing the whole suite.
- **Why:** `workers: 1` or serial mode is the tempting fix for one shared resource. A lock serialises only the tests that touch it; tests sharing a lock never run concurrently across files, workers and projects.
- **Real example:** Two Orderly tests in different files change the same workspace setting. We add `{ lock: '...' }` to both, a list of two locks, `test.describe.configure({ lock })`, and the built-in `'-exclusive-'` for a test that flips the buggy-build switch.
- **Analogy:** One key on a hook for the single meeting room: everyone else keeps working, only people who need that room wait.
- **Demo:** Browser: the settings page changed by two tests · IDE: lock on a test, on a describe, exclusive lock · Run: failing collision first, then the locked run timeline in the report.
- **Interview questions:** 1) Two tests share one resource. How do you keep the suite parallel? 2) What does the `'-exclusive-'` lock do? 3) Why is a lock better than `workers: 1`?
- **Sketchboard:** 1) An open office with one meeting room and one key on a hook; two people wait, the rest work.
- **3D scene (Three.js):** Several worker lanes reach for one shared block labelled "exclusive". A lock closes on it while one lane uses it and the others queue, then opens for the next lane.
- **Docs:** https://playwright.dev/docs/test-parallel · https://playwright.dev/docs/release-notes
- **VERIFY:** The docs note that in default and serial modes a lock declared on any test is held for the whole file; show this in a real run. `testInfo.locks` is 1.66: re-read docs for 1.66 before mentioning it.
- **Real on screen:** The Parallelism page at https://playwright.dev/docs/test-parallel, section on locks, and the lock entry on https://playwright.dev/docs/release-notes. Then the failing collision run in the terminal, and the HTML report timeline with locked tests never overlapping. testInfo.locks is not shown until the 1.66 docs describe it.
- **Story beat:** Two Orderly tests fight over one workspace setting, and the team serialises only them while the rest stays parallel.

#### 17.6 Worker index, per-worker data, `--shuffle` and `maxFailures`
- **Type:** demo · **Length:** 6 min
- **Goal:** Give each worker its own data, prove tests are order-independent and stop a broken run early.
- **Why:** Tests that pass only in one order hide shared state. `--shuffle [seed]` finds them, and the printed seed reproduces the order. `maxFailures` saves CI minutes when everything is red.
- **Real example:** Orderly workspaces named from `testInfo.parallelIndex`; we show that a restarted worker keeps `parallelIndex` and gets a new `workerIndex`. Unique names from `testInfo.testId`. Then `--shuffle`, and `--max-failures` with its short form `-x`.
- **Analogy:** Numbered lockers at a swimming pool: your number, your stuff, nobody else's.
- **Demo:** Browser: two workspaces, one per worker · IDE: the fixture using `parallelIndex` · Run: shuffled run with the seed, repeat with the same seed, then a `-x` run.
- **Interview questions:** 1) What is the difference between `workerIndex` and `parallelIndex`? 2) How do you prove your tests do not depend on order? 3) What does `maxFailures` do?
- **Sketchboard:** 1) A wall of numbered lockers, one swimmer per locker. 2) A deck of cards being shuffled with a number tag on the deck.
- **3D scene (Three.js):** Worker lanes carry number badges and each picks the data crate with its own number. A shuffle swaps card order, and a counter labelled "max failures" stops the run early.
- **Docs:** https://playwright.dev/docs/test-parallel · https://playwright.dev/docs/test-cli
- **Real on screen:** The Parallelism page at https://playwright.dev/docs/test-parallel, sections on worker index and parallel index and on shuffle, plus --shuffle and --max-failures on https://playwright.dev/docs/test-cli. Then two Orderly workspaces, one per worker, and terminal runs: shuffled with the printed seed, repeated with that seed, then a -x run.
- **Story beat:** Orderly's tests pass only in one order, and a shuffled run with a seed exposes the hidden shared state.

#### 17.7 Interview corner: Isolation, parallelism and locks
- **Type:** interview · **Length:** 5 min
- **Goal:** Explain how Playwright runs tests in parallel and how you keep them independent.
- **Why:** "How do you make tests parallel-safe?" separates people who ran a big suite from people who ran ten tests.
- **Real example:** Answers use the Orderly workspaces, locks and shuffle run from this section.
- **Analogy:** Explaining the rules of a shared kitchen to a new flatmate.
- **Demo:** none
- **Interview questions:** 1) Explain workers, contexts and pages and how they relate. 2) Your tests pass alone and fail together. Where do you look? 3) Serial mode, `workers: 1` or a lock: which and why?
- **Sketchboard:** 1) A shared kitchen with labelled shelves per person and one shared oven with a sign-up sheet.
- **3D scene (Three.js):** Recap: glass rooms labelled "contexts", worker towers and parallel lanes rotate into one combined view, each part lighting up as its interview question is named.
- **Docs:** https://playwright.dev/docs/test-parallel · https://playwright.dev/docs/browser-contexts
- **Real on screen:** Each answer plays a real clip: the DevTools Application panel on two Orderly contexts, the terminal worker count, the report timeline with locked tests, and the shuffled run with its seed, plus https://playwright.dev/docs/test-parallel. A Mermaid diagram of workers, contexts and pages drawn from the section's lesson files.
- **Story beat:** An interviewer asks how Orderly's suite stays parallel-safe, and the learner walks through workers, contexts and locks.

### Section 18: Timeouts, retries and flaky tests  (8 lectures, about 44 min)
The learner knows every timeout by name and treats a flaky test as a bug with a cause. By the end they can reproduce a flaky Orderly test on demand, find the cause and fix it without raising a timeout.

#### 18.1 The timeout map
- **Type:** concept · **Length:** 6 min
- **Goal:** Name each timeout, its default and what it covers.
- **Why:** "Just raise the timeout" needs the question "which one?". The runner has a 30 second test timeout and a 5 second expect timeout. It has no default action or navigation timeout, no default `globalTimeout`, and a fixture shares the test timeout unless given its own.
- **Real example:** Orderly's 5-second report: an assertion with the default expect timeout fails just before the report is ready, while the click that started it never times out by itself.
- **Analogy:** A football match: the match clock, the shot clock and the stadium closing time are three different clocks.
- **Demo:** none
- **Interview questions:** 1) What are the default test and expect timeouts? 2) What is the default action timeout in the test runner? 3) What does the test timeout include?
- **Sketchboard:** 1) Nested clocks: a big one labelled Whole run, inside it Test, inside it Assertion, with two faint clocks labelled Action and Navigation marked "off by default".
- **3D scene (Three.js):** Nested bars on a timeline labelled "whole run", "one test", "one action" and "one assertion", each shorter bar inside the longer one, with a red marker where one runs out.
- **Docs:** https://playwright.dev/docs/test-timeouts
- **Real on screen:** The Timeouts page at https://playwright.dev/docs/test-timeouts, scrolled to its table of timeouts and defaults. Then a real failing run on the slow Orderly /dashboard sales report, with the error message in the terminal naming the expect timeout.
- **Story beat:** Orderly's slow sales report starts failing tests, and the team first learns which clock actually ran out.

#### 18.2 `test.setTimeout`, `test.slow` and timeouts for hooks and fixtures
- **Type:** demo · **Length:** 5 min
- **Goal:** Give one slow test, hook or fixture more time without changing the rest.
- **Why:** Raising the global `timeout` hides every slow test. A local change documents which test is slow and why. The docs say you should not need to change the low-level action and navigation timeouts.
- **Real example:** The Orderly report test with `test.slow()` and with `test.setTimeout`. A `beforeEach` that extends time with `testInfo.setTimeout(testInfo.timeout + 30_000)`, `test.setTimeout` inside `beforeAll`, one assertion with its own `{ timeout }`, and `expect: { timeout }` in the config.
- **Analogy:** Giving one runner with a heavy backpack a later cut-off, instead of moving the finish time for everyone.
- **Demo:** Browser: slow dashboard · IDE: the four ways to extend time · Run: a timeout failure message, then the passing run.
- **Interview questions:** 1) How do you give one test more time? 2) How do you extend the timeout from a `beforeEach` hook? 3) Why is raising `actionTimeout` rarely the answer to flakiness?
- **Sketchboard:** 1) A race finish line with one runner carrying a heavy backpack and a personal, later stopwatch.
- **Docs:** https://playwright.dev/docs/test-timeouts
- **Real on screen:** The Timeouts page at https://playwright.dev/docs/test-timeouts, sections on test timeout, expect timeout, and hooks and fixtures. Then Orderly /dashboard with its spinner, the timeout failure message in the terminal, and the passing run after test.slow.
- **Story beat:** Only Orderly's report test is slow, so the team gives it more time without slowing the rest of the suite.

#### 18.3 Retries and the worker-restart model
- **Type:** concept · **Length:** 5 min
- **Goal:** Describe exactly what Playwright does after a test fails.
- **Why:** People assume a retry reruns the test in the same browser. On any failure Playwright discards the whole worker process with its browser and starts a new one; `beforeAll` runs again; with retries enabled the new worker starts with the failed test. By default failing tests are not retried.
- **Real example:** An Orderly file with five tests where the third fails: we follow the first worker, its end, and the second worker picking up from the failed test.
- **Analogy:** A spilled drink in a cinema seat: you are not wiped down, you are moved to a clean seat and the scene is replayed.
- **Demo:** none
- **Interview questions:** 1) What happens to the worker when a test fails? 2) Are retries on by default? 3) Why does `beforeAll` run again after a failure?
- **Sketchboard:** 1) A timeline: worker one runs two tests, stops at a red cross, worker two starts with the same test and continues.
- **3D scene (Three.js):** A worker tower runs a test card that turns red. The tower collapses, a fresh tower rises in its place, and the same card runs again under a label reading "retry".
- **Docs:** https://playwright.dev/docs/test-retries
- **Real on screen:** The Retries page at https://playwright.dev/docs/test-retries, sections on worker process and retries. Then the terminal list output of the five-test Orderly file, showing the failure, the new worker and the rerun, then the trace viewer opened on the failed attempt.
- **Story beat:** An Orderly test fails mid-file and the team learns exactly what the runner does next.

#### 18.4 Passed, flaky, failed: reading retry results
- **Type:** demo · **Length:** 5 min
- **Goal:** Enable retries at the right level and read the three result categories.
- **Why:** With retries on, a green run can still contain bad news. "Flaky" means failed first and passed on retry; treating it as passed is how suites rot.
- **Real example:** An Orderly toast test that fails on the first attempt. We set `retries` in the config, `--retries` on the command line, `test.describe.configure({ retries })` for one group, and read `testInfo.retry` to clean up before a second attempt.
- **Analogy:** A student who passes the exam on the second sitting: passed, but the first paper is still worth reading.
- **Demo:** Browser: the disappearing toast · IDE: retries at three levels, `testInfo.retry` · Run: HTML report with the flaky label and both attempts with their traces.
- **Interview questions:** 1) Define passed, flaky and failed. 2) How do you set retries for one group only? 3) How does a test know it is running as a retry?
- **Sketchboard:** 1) Three exam papers: a tick, a cross followed by a tick, and three crosses, labelled Passed, Flaky, Failed.
- **3D scene (Three.js):** Three test cards travel a timeline: one green at first try labelled "passed", one red then green labelled "flaky", one red on every try labelled "failed".
- **Docs:** https://playwright.dev/docs/test-retries
- **Real on screen:** The Retries page at https://playwright.dev/docs/test-retries, sections on retries and flaky tests. Then Orderly's disappearing toast in the browser, and the HTML report with the flaky label and both attempts, each with its own trace opened in the trace viewer.
- **Story beat:** The suite turns green with a flaky label on Orderly's toast test, and the team refuses to call it passed.

#### 18.5 `retryStrategy` and conditional retry rules
- **Type:** concept · **Length:** 6 min
- **Goal:** Choose when and how failed tests are retried.
- **Why:** Retrying every failure three times hides product bugs and wastes time. The newer options retry only failures that look like infrastructure problems, and move retries away from the tests that are still waiting.
- **Real example:** For Orderly: one retry for anything, more only when the error matches a browser crash. `retryStrategy` values `'immediate'` (default), `'isolated'` (1.62) and `'deferred'` (1.66: retries queued after tests that have not run yet, and can run in parallel). Rules are a list with `count` and `condition`; the largest matching `count` applies.
- **Analogy:** A doctor who orders a second test only when the first result looks like a lab error, not for every patient.
- **Demo:** none
- **Interview questions:** 1) Why not simply set `retries: 3` for everything? 2) What is the idea behind a conditional retry rule? 3) How does a deferred retry differ from an immediate one?
- **Sketchboard:** 1) A sorting desk: failed tests go left to "retry, looks like a crash" or right to "do not retry, looks like a bug". 2) A queue where a failed test rejoins at the back.
- **Docs:** https://playwright.dev/docs/api/class-testconfig · https://playwright.dev/docs/release-notes · https://github.com/microsoft/playwright/releases/tag/v1.66.0
- **VERIFY:** re-read docs for 1.66: conditional retry rules and `retryStrategy: 'deferred'` come only from the GitHub release. The test-retries guide did not mention `retryStrategy` at all; read the TestConfig API page for what `'isolated'` does exactly before scripting.
- **Real on screen:** The TestConfig page at https://playwright.dev/docs/api/class-testconfig, the retries and retryStrategy entries, and the 1.62 entry on https://playwright.dev/docs/release-notes. The 1.66 release page https://github.com/microsoft/playwright/releases/tag/v1.66.0 is shown only as the source for features playwright.dev does not yet document.
- **Story beat:** Retrying every Orderly failure three times starts hiding real bugs, and the team retries only what looks like infrastructure.

#### 18.6 `--fail-on-flaky-tests` and `--repeat-each`
- **Type:** demo · **Length:** 5 min
- **Goal:** Make CI refuse flaky tests and reproduce a flaky test locally.
- **Why:** "It passed on retry, ship it" is the tempting way. `--fail-on-flaky-tests` turns flaky into a failing run. And you cannot fix what you cannot reproduce: `--repeat-each` runs a test many times in one command.
- **Real example:** The flaky Orderly toast test run with `--repeat-each` until it fails some of the time, with the count of failures as our baseline. Then the CI command with `--fail-on-flaky-tests`, and `--last-failed` to rerun only the failures.
- **Analogy:** Tossing a coin once tells you nothing; tossing it fifty times tells you if it is bent.
- **Demo:** Browser: the toast test replayed · IDE: nothing changes in the code, only the commands and `failOnFlakyTests` in config · Run: the repeated run with its failure count, then the failing CI-style run.
- **Interview questions:** 1) How do you reproduce a test that fails one time in twenty? 2) What does `--fail-on-flaky-tests` change? 3) How do you rerun only the tests that failed last time?
- **Sketchboard:** 1) A hand tossing a coin many times with a tally sheet of results.
- **Docs:** https://playwright.dev/docs/test-cli · https://playwright.dev/docs/api/class-testconfig
- **Real on screen:** The --repeat-each, --fail-on-flaky-tests and --last-failed rows on https://playwright.dev/docs/test-cli, and failOnFlakyTests on https://playwright.dev/docs/api/class-testconfig. Then the terminal: the repeated Orderly toast run with its failure count, then the failing CI-style run.
- **Story beat:** Orderly's toast test fails now and then, and the team must reproduce it on demand before anyone can fix it.

#### 18.7 A method for finding the root cause of a flaky test
- **Type:** demo · **Length:** 7 min
- **Goal:** Follow a fixed method: reproduce, read the trace of the failing attempt, widen the race, name the cause, fix, prove.
- **Why:** Adding a wait or a retry is the tempting fix and leaves the race in place. Slowing the app down on purpose turns "sometimes" into "always", and then the cause is visible.
- **Real example:** An Orderly test that asserts right after saving an order. We use Orderly's planned delay and fault switches (for example the `x-orderly-delay` and `x-orderly-fail` headers, accepted only on `/api`) to make the failure constant, read the trace, replace the fixed assumption with a web-first assertion, then run with `--repeat-each` again and compare with the baseline.
- **Analogy:** Finding a leak by raising the water pressure until the drip becomes a jet.
- **Demo:** Browser: order saved slowly, toast late · IDE: the switch turned on for one test, then the fix · Run: trace of the failing attempt, then the repeated run with zero failures.
- **Interview questions:** 1) Walk me through how you debug a flaky test. 2) Why is a hard wait not a fix? 3) How do you prove a flaky test is fixed?
- **Sketchboard:** 1) A plumber turning up a pressure valve and a thin drip becoming a clear jet from one joint. 2) Six stepping stones labelled Reproduce, Trace, Widen, Name, Fix, Prove.
- **3D scene (Three.js):** A green run and a red run of the same test lie as two stacked timelines. A magnifier slides along both until the first point where they differ glows amber.
- **Docs:** https://playwright.dev/docs/test-retries · https://playwright.dev/docs/test-timeouts · https://playwright.dev/docs/test-cli · research/03-demo-app.md section 7.1
- **VERIFY:** Orderly does not exist yet. Confirm the final names and behaviour of the delay and fault switches and how a test turns them on (the research file gives the headers as examples only).
- **Real on screen:** The Retries page at https://playwright.dev/docs/test-retries, then the trace viewer opened on the failing attempt of the Orderly order test, with its Network tab showing the slowed API call. Orderly /orders/new with the DevTools Network panel showing the delayed request. Then the repeated run with --repeat-each and zero failures. Switch names follow the built app.
- **Story beat:** A save-order test fails once in a while on Orderly, and the team turns the drip into a jet to find the cause.

#### 18.8 Interview corner: Timeouts, retries and flaky tests
- **Type:** interview · **Length:** 5 min
- **Goal:** Answer flakiness questions with a method and correct defaults.
- **Why:** "How do you handle flaky tests?" is asked in almost every automation interview. "We add retries" is the answer that loses the job.
- **Real example:** Answers use the Orderly toast and order tests from this section.
- **Analogy:** A mechanic explaining how they find a rattle, instead of saying they turn the radio up.
- **Demo:** none
- **Interview questions:** 1) Name the timeouts in Playwright Test and their defaults. 2) What exactly happens when a test fails and retries are on? 3) A test fails one run in thirty on CI only. What do you do, step by step?
- **Sketchboard:** 1) A mechanic listening to an engine with a stethoscope while a radio sits switched off on the bench.
- **Docs:** https://playwright.dev/docs/test-timeouts · https://playwright.dev/docs/test-retries
- **Real on screen:** Each answer cuts to a real clip: the timeouts table on https://playwright.dev/docs/test-timeouts, the report with flaky and failed attempts, the trace of the failing Orderly order test, and the repeat-each run before and after the fix, plus https://playwright.dev/docs/test-retries.
- **Story beat:** An interviewer asks how flaky tests are handled at Orderly, and the learner answers with a method, not more retries.

### Section 19: Data-driven tests  (5 lectures, about 25 min)
The learner runs one test body against many inputs and knows where the data should come from. By the end Orderly has parameterised validation tests fed from an array, a project option, a CSV file and the environment.

#### 19.1 Parameterise with `forEach`, and where the hooks go
- **Type:** demo · **Length:** 5 min
- **Goal:** Generate tests from an array and place hooks correctly.
- **Why:** Copy and paste with one value changed is the tempting way. A loop gives one test per row, each with a unique title. The trap is hooks: put them outside the `forEach` so they register once, or inside a `test.describe` within the loop for hooks per iteration.
- **Real example:** Orderly order form validation: a list of invalid inputs and the inline error each should show. We put a `beforeEach` in the wrong place first and count how often it runs.
- **Analogy:** A biscuit cutter: one shape, many biscuits, and you only switch the oven on once.
- **Demo:** Browser: order form with inline errors · IDE: the data array, the loop, hook placement · Run: the report with one named test per row.
- **Interview questions:** 1) How do you run the same test with ten inputs? 2) Why must each generated test have a unique title? 3) Where do hooks go when tests are created in a loop?
- **Sketchboard:** 1) One biscuit cutter, a tray of identical biscuits with different toppings, one oven.
- **Docs:** https://playwright.dev/docs/test-parameterize
- **Real on screen:** The Parameterize tests page at https://playwright.dev/docs/test-parameterize, sections on parameterized tests and on hooks before and after. Then Orderly /orders/new with its inline errors and DevTools Elements panel on an input with aria-invalid, and the HTML report with one named test per row.
- **Story beat:** Orderly's order form has many validation rules, and the team checks them all with one test body.

#### 19.2 Project-level parameters
- **Type:** demo · **Length:** 6 min
- **Goal:** Run the whole suite once per value of a typed project option.
- **Why:** Looping inside every test file over the same list repeats the loop everywhere. A project option moves the variation into the config, where it is typed and visible, and the report groups results by project.
- **Real example:** Orderly roles: an option fixture declared with `{ option: true }`, set to a different role in each project's `use`, typed with `defineConfig<TestOptions>`, and consumed inside an overridden `page` fixture so the page looks as that role sees it.
- **Analogy:** The same tour of a museum given three times, once for each language group.
- **Demo:** Browser: the page that looks different per role · IDE: the option, the typed config, the consuming fixture · Run: the report grouped by the three projects.
- **Interview questions:** 1) What is the difference between test-level and project-level parameterisation? 2) How does the config get type checking for your own option? 3) When would you choose a project parameter over a loop?
- **Sketchboard:** 1) One museum route and three tour groups each holding a different flag.
- **Docs:** https://playwright.dev/docs/test-parameterize · https://playwright.dev/docs/test-fixtures
- **Real on screen:** The Parameterize tests page at https://playwright.dev/docs/test-parameterize, section on parameterized projects, and option fixtures on https://playwright.dev/docs/test-fixtures. Then the planned Orderly page that looks different per role, and the HTML report grouped by the three role projects.
- **Story beat:** Admins, managers and viewers see Orderly differently, so the whole suite runs once per staff role.

#### 19.3 Tests from a CSV file
- **Type:** demo · **Length:** 5 min
- **Goal:** Generate tests from rows of a CSV file.
- **Why:** Data kept in a spreadsheet by a business analyst should not be retyped into code. The file must be read synchronously while tests are collected, which is why the docs use `fs.readFileSync` with `parse` from `csv-parse/sync`.
- **Real example:** A CSV of Orderly products with a test-case name column, parsed with `columns: true` and `skip_empty_lines: true`, one test per record.
- **Analogy:** A mail merge: one letter template, one address list, a letter per row.
- **Demo:** Browser: product form · IDE: the CSV file, reading and parsing it, the `for...of` loop · Run: `--list` showing one test per row, then the run.
- **Interview questions:** 1) How do you drive tests from a CSV file? 2) Why is the file read synchronously at the top of the spec? 3) What goes wrong if two rows produce the same test title?
- **Sketchboard:** 1) A letter template and an address list feeding a printer that outputs a stack of letters.
- **Docs:** https://playwright.dev/docs/test-parameterize
- **VERIFY:** The reason given for synchronous reading (collection time) is our explanation, not a sentence in the research file; confirm against the parameterize page.
- **Real on screen:** The Parameterize tests page at https://playwright.dev/docs/test-parameterize, section on creating tests from a CSV file. Then the CSV in the IDE beside the Orderly product form, and the terminal output of npx playwright test --list with one test per row, then the run.
- **Story beat:** Orderly's product team keeps test cases in a spreadsheet, and the suite reads it directly instead of retyping rows.

#### 19.4 Environment-driven data and a first look at test data builders
- **Type:** demo · **Length:** 5 min
- **Goal:** Feed values from the environment and build test data in code instead of relying on fixed records.
- **Why:** Static data files grow stale and collide in parallel runs. Secrets come from the environment, never from source. A builder creates fresh, valid data with only the interesting field changed; the full pattern comes in the framework part.
- **Real example:** Orderly user name and password read from `process.env`, set on the command line in Bash and PowerShell form. Then a small planned customer builder with sensible defaults and a name made unique with `testInfo.testId`.
- **Analogy:** A sandwich shop: a standard sandwich by default, and you only say what you want different.
- **Demo:** Browser: customer created with built data · IDE: env values in a test, then the builder function · Run: two parallel runs with no name collisions.
- **Interview questions:** 1) How do you pass credentials to tests? 2) What is a test data builder and what problem does it solve? 3) Static data file or generated data: how do you decide?
- **Sketchboard:** 1) A sandwich counter with a "standard" sandwich and a customer pointing at one ingredient to change.
- **Docs:** https://playwright.dev/docs/test-parameterize · https://playwright.dev/docs/test-parallel
- **Real on screen:** The Parameterize tests page at https://playwright.dev/docs/test-parameterize, section on passing environment variables, and https://playwright.dev/docs/test-parallel. Then the customer created by the builder on Orderly /customers, and two parallel terminal runs with no name collisions.
- **Story beat:** Orderly's static test data keeps colliding in parallel runs, so the team builds fresh customers per test.

#### 19.5 Interview corner: Data-driven tests
- **Type:** interview · **Length:** 4 min
- **Goal:** Explain the ways to parameterise tests and when each fits.
- **Why:** "Is your framework data-driven?" is a standard question; the good answer names the source of data and the reason for it.
- **Real example:** Answers use the Orderly validation, role, CSV and builder examples.
- **Analogy:** Choosing between a recipe card, a buffet and a set menu depending on who is eating.
- **Demo:** none
- **Interview questions:** 1) What ways does Playwright Test give you to parameterise tests? 2) Where do hooks go in a parameterised file and why? 3) How do you keep test data from colliding in parallel runs?
- **Sketchboard:** 1) Four sources pouring into one funnel labelled "one test body": a list, a settings dial, a spreadsheet, an envelope marked secret.
- **Docs:** https://playwright.dev/docs/test-parameterize
- **Real on screen:** Each answer plays a real clip: the Parameterize tests page at https://playwright.dev/docs/test-parameterize, the report with one test per row, the report grouped by role projects, and the --list output from the CSV file, all against Orderly.
- **Story beat:** An interviewer asks whether Orderly's framework is data-driven, and the learner names each data source and why.

### Section 20: Authentication  (8 lectures, about 46 min)
The learner logs in once and reuses the session safely across a parallel suite. By the end Orderly tests start signed in as admin, manager or viewer, with one account per worker, API login, and a second factor handled.

#### 20.1 `storageState`: log in once, reuse everywhere
- **Type:** concept · **Length:** 5 min
- **Goal:** Explain what storage state is and how reusing it removes the login step from tests.
- **Why:** Logging in through the UI before every test is the tempting way, and it is slow and tests the login form hundreds of times. A saved state file lets each fresh context start already signed in.
- **Real example:** Orderly's UI uses a cookie session. After one login the state is saved to a file under `playwright/.auth`, and the `storageState` option loads it into every new context. The docs say this covers cookies, local storage, IndexedDB and passkey based authentication.
- **Analogy:** A festival wristband: you queue at the gate once, then walk in and out all weekend.
- **Demo:** none
- **Interview questions:** 1) What is `storageState`? 2) Why not log in through the UI in every test? 3) Does reusing state break test isolation?
- **Sketchboard:** 1) A festival gate with one long queue, and people with wristbands walking straight in through a side entrance.
- **3D scene (Three.js):** A key card labelled "saved login" is made once at a desk, copied, and slid into many sealed glass rooms, each door opening already signed in.
- **Docs:** https://playwright.dev/docs/auth
- **Real on screen:** The Authentication page at https://playwright.dev/docs/auth, section on core concepts and reusing signed-in state. Then Orderly /login with the DevTools Application panel on Cookies showing the orderly_session cookie after sign-in, and a new context landing on /dashboard already signed in.
- **Story beat:** Every Orderly test logs in through the form, and the suite is spending more time at the front door than testing.

#### 20.2 The setup project, and why not `globalSetup`
- **Type:** demo · **Length:** 7 min
- **Goal:** Build the recommended login flow with a setup project and dependencies.
- **Why:** Older tutorials log in inside `globalSetup`. That code gets no trace, no fixtures, no report entry and ignores options like `headless` and `testIdAttribute`. A setup project is a normal test with all of them.
- **Real example:** An Orderly `auth.setup.ts` that logs in on the login page, waits for the URL after login, and saves the context's storage state. A `setup` project matches it; browser projects set `storageState` and `dependencies`. UI mode does not run setup by default, so we enable it in the filters once.
- **Analogy:** The first person in opens the office and leaves the door unlocked for everyone else.
- **Demo:** Browser: one login, then tests starting on the signed-in dashboard · IDE: the setup file and the config · Run: report with the setup test first and its trace, then UI mode filters.
- **Interview questions:** 1) How do you share a login across tests in Playwright? 2) What does a setup project give you that `globalSetup` does not? 3) Why might tests fail as logged out in UI mode?
- **Sketchboard:** 1) An early worker unlocking an office door, colleagues walking in behind without stopping.
- **3D scene (Three.js):** A small platform labelled "setup" runs first and produces a key card. A bridge then extends to the platforms labelled "tests", which light up only after the card arrives.
- **Docs:** https://playwright.dev/docs/auth · https://playwright.dev/docs/test-global-setup-teardown
- **Real on screen:** The Authentication page at https://playwright.dev/docs/auth, section on basic shared account in all tests, and https://playwright.dev/docs/test-global-setup-teardown. Then Orderly /login once and tests starting on /dashboard, the HTML report with the setup test and its trace first, and the UI mode filters enabling setup.
- **Story beat:** The first person into Orderly's suite now signs in for everyone, and the rest walk straight to the dashboard.

#### 20.3 One account per worker
- **Type:** demo · **Length:** 6 min
- **Goal:** Give each parallel worker its own signed-in account.
- **Why:** One shared account is fine until tests change server-side state. Then parallel tests overwrite each other. One account per worker keeps runs parallel and independent.
- **Real example:** A worker-scoped `workerStorageState` fixture for Orderly: sign up or log in an account chosen by `test.info().parallelIndex`, in a page created with `storageState: undefined` so the login is clean, save the state under the project's `outputDir`, and override the `storageState` fixture to use it.
- **Analogy:** Each cashier logs in to their own till with their own code.
- **Demo:** Browser: two workers signed in as two different users · IDE: the fixtures file with the worker fixture and the override · Run: parallel run with the user name logged per worker.
- **Interview questions:** 1) When is one shared account not enough? 2) How do you give each worker a different account? 3) Why create the login page with `storageState: undefined`?
- **Sketchboard:** 1) Three tills, three cashiers, each with a different name badge.
- **3D scene (Three.js):** Four worker lanes each receive a different key card labelled "account 1" to "account 4", so no two lanes ever share an account.
- **Docs:** https://playwright.dev/docs/auth · https://playwright.dev/docs/test-parallel
- **Real on screen:** The Authentication page at https://playwright.dev/docs/auth, section on one account per parallel worker, plus https://playwright.dev/docs/test-parallel. Then two Orderly windows signed in as different users, and the terminal parallel run logging the user per worker.
- **Story beat:** Parallel Orderly tests overwrite each other in one shared account, so each worker signs in as its own user.

#### 20.4 Log in through the API
- **Type:** demo · **Length:** 5 min
- **Goal:** Replace the UI login in setup with one API request.
- **Why:** The login form is tested once in its own spec. For setup it is the slowest and most fragile way to get a cookie. Storage state is interchangeable between `APIRequestContext` and `BrowserContext`, so a request can produce it.
- **Real example:** Orderly's `POST /api/auth/login` sets the session cookie. The setup test uses the `request` fixture, posts the credentials, then calls `request.storageState({ path })`. In the worker-fixture version we create a context with `request.newContext({ storageState: undefined })` and dispose it.
- **Analogy:** Using the staff entrance with your badge instead of queueing at the public door.
- **Demo:** Browser: tests starting signed in, no login page ever shown · IDE: the API setup test next to the UI one · Run: duration of both setups compared in the report.
- **Interview questions:** 1) How can an API call log a browser in? 2) Why is API login better for setup? 3) Do you still need a UI login test?
- **Sketchboard:** 1) A building with a long queue at the front door and one person swiping a badge at a side door.
- **3D scene (Three.js):** A packet labelled "login" travels straight to a server tower and returns a key card, while a long winding path through the login page stays greyed out beside it.
- **Docs:** https://playwright.dev/docs/auth · https://playwright.dev/docs/api-testing
- **Real on screen:** The Authentication page at https://playwright.dev/docs/auth, section on authenticating with API request, and https://playwright.dev/docs/api-testing. Then the Orderly /api/docs page on POST /api/auth/login, the trace viewer Network tab showing the login request, and the report comparing UI and API setup durations.
- **Story beat:** Orderly's login form is tested once, and setup now signs in through the API side door instead.

#### 20.5 Multiple roles, and two roles in one test
- **Type:** demo · **Length:** 6 min
- **Goal:** Run tests as different roles and put two roles in the same test.
- **Why:** Logging out and in again inside a test is the tempting way. Separate state files, and separate contexts when two users must act at once, are faster and closer to reality.
- **Real example:** Orderly admin, manager and viewer: three setup tests write three state files, and a file picks one with `test.use({ storageState })`. Then one test opens two contexts with `browser.newContext({ storageState })`: the admin changes an order and the viewer sees the change. Finally `adminPage` and `viewerPage` as fixtures.
- **Analogy:** Two phones on the table, each signed in as a different person, to check a chat from both sides.
- **Demo:** Browser: admin and viewer windows side by side · IDE: role state files, two contexts, then the fixtures · Run: trace with two pages in one test.
- **Interview questions:** 1) How do you test with several user roles? 2) How do you test an interaction between two users in one test? 3) Why two contexts and not two pages in one context?
- **Sketchboard:** 1) Two phones side by side with different avatars, a message arrow going from one to the other.
- **3D scene (Three.js):** Two glass rooms side by side labelled "admin" and "viewer", each with its own key card. An action in the admin room makes a change appear in the viewer room.
- **Docs:** https://playwright.dev/docs/auth · https://playwright.dev/docs/browser-contexts
- **Real on screen:** The Authentication page at https://playwright.dev/docs/auth, section on multiple signed-in roles and testing multiple roles together, and https://playwright.dev/docs/browser-contexts. Then Orderly admin and viewer windows side by side on /orders, and the trace viewer showing both pages in one test.
- **Story beat:** Orderly's admin, manager and viewer each need their own signed-in tests, and one test watches admin and viewer together.

#### 20.6 Session storage, IndexedDB, opting out, and keeping auth files out of git
- **Type:** demo · **Length:** 6 min
- **Goal:** Handle the cases where saved state is incomplete, unwanted or dangerous.
- **Why:** People assume the state file holds everything. Session storage is not persisted, and IndexedDB is not included unless you pass `indexedDB: true`. The file can also impersonate you, which is why the docs strongly discourage committing it.
- **Real example:** Orderly keeps a preference in session storage: we save it with `page.evaluate` and restore it with `context.addInitScript`. The login page tests opt out with `test.use({ storageState: { cookies: [], origins: [] } })`. We add `playwright/.auth` to the ignore file and discuss expired state.
- **Analogy:** A house key: useful to copy for your family, never to be taped to the front door.
- **Demo:** Browser: login page shown again for the opted-out file · IDE: the session storage recipe, the opt-out, the ignore rule · Run: both spec files, then `git status` showing the auth folder ignored.
- **Interview questions:** 1) Is session storage saved in storage state? 2) How do you run a test logged out when the project is logged in? 3) Why must auth state files never be committed?
- **Sketchboard:** 1) A key taped to a front door with a red cross, next to a key in a locked drawer with a green tick.
- **Docs:** https://playwright.dev/docs/auth
- **Real on screen:** The Authentication page at https://playwright.dev/docs/auth, sections on session storage and on keeping state files out of version control. Then Orderly with the DevTools Application panel on Session storage, the login page shown again for the opted-out file, and the terminal running git status with the auth folder ignored.
- **Story beat:** Orderly's saved login file could impersonate a staff member, so the team keeps it out of the repo.

#### 20.7 A second factor: TOTP on Orderly, and passkeys in brief
- **Type:** demo · **Length:** 6 min
- **Goal:** Log in to an account protected by a time-based code and know the passkey API exists.
- **Why:** "Turn 2FA off in test" is the tempting way and leaves the real login path untested. With a test secret the test can generate the same code an authenticator app would. Passkeys cannot be typed at all, so Playwright has `browserContext.credentials` (1.61) with `create()`, `install()` and `get()`.
- **Real example:** Orderly's optional TOTP second factor with its documented test secret: the setup test generates the code, submits it and saves the state, so other tests never see the prompt. Passkeys are shown as a short overview only.
- **Analogy:** A hotel safe with a code that changes every thirty seconds, and you hold the device that shows it.
- **Demo:** Browser: Orderly asking for the six-digit code · IDE: the setup test generating the code from the test secret · Run: setup passing, a dependent test starting signed in.
- **Interview questions:** 1) How do you automate a login with a TOTP second factor? 2) Why is disabling 2FA in the test environment a weak answer? 3) How can Playwright test a passkey login?
- **Sketchboard:** 1) A safe with a small display and a pocket device, both showing the same blank code window with a clock icon.
- **Docs:** https://playwright.dev/docs/auth · https://playwright.dev/docs/api/class-credentials · https://playwright.dev/docs/release-notes · research/03-demo-app.md section 7.1
- **VERIFY:** No research file names a library for generating TOTP codes; choose and verify one. Orderly's TOTP flow and test secret are planned, not built. `browserContext.credentials` is in release notes and the API index only, not in the auth guide: read the Credentials API page before scripting, and check the `credentials` storage-state option (1.62).
- **Real on screen:** The Credentials page at https://playwright.dev/docs/api/class-credentials and the 1.61 entry on https://playwright.dev/docs/release-notes, shown for the passkey overview. Orderly's planned TOTP prompt and its setup run are recorded only once the flow and a code library are built and verified.
- **Story beat:** Orderly turns on a second factor for staff accounts, and the suite must keep signing in without switching it off.

#### 20.8 Interview corner: Authentication
- **Type:** interview · **Length:** 5 min
- **Goal:** Describe a complete authentication strategy for a parallel suite.
- **Why:** Authentication questions show whether a candidate has thought about speed, isolation and security together.
- **Real example:** Answers use the Orderly setup project, per-worker accounts and role files from this section.
- **Analogy:** Explaining a building's access system: front desk, badges, visitor passes and who must never get a master key.
- **Demo:** none
- **Interview questions:** 1) How do you handle login in your Playwright framework? 2) Shared account, account per worker, or account per test: how do you choose? 3) What is in a storage state file and why is it sensitive?
- **Sketchboard:** 1) A building lobby with a front desk, staff badges, a visitor pass and a locked cabinet for the master key.
- **Docs:** https://playwright.dev/docs/auth · https://playwright.dev/docs/test-global-setup-teardown
- **Real on screen:** Each answer cuts to a real clip: the Authentication page at https://playwright.dev/docs/auth, the setup project first in the HTML report, two worker accounts on Orderly, and the DevTools Application panel showing the orderly_session cookie behind the saved state.
- **Story beat:** An interviewer asks how Orderly's three staff roles sign in across a parallel suite, and the learner lays out the strategy.
