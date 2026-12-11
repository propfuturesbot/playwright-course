## Part 6: Architecture and debugging

### Section 30: How Playwright really works  (12 lectures, about 74 min)
The learner can name every component that takes part in a test run and say what each one does, for a UI test and for an API test. By the end they can follow one click and one API call through a captured real log, and explain workers, failures, remote browsers and shards on the same picture.

#### 30.1 The whole picture: who takes part in a test run
- **Type:** concept · **Length:** 6 min
- **Goal:** Name the parts of a run (the command, the config, the test runner, worker processes, fixtures, the Playwright library, the browser, reporters) and what each is responsible for.
- **Why:** Most courses type code without saying how Playwright works, so learners cannot reason about failures. One map first makes every later lecture a zoom into one box.
- **Real example:** One Orderly customers test and one Orderly API test, placed on the same map.
- **Analogy:** A restaurant: the manager reads the bookings, each cook has a separate kitchen, and waiters carry orders to the stove and back.
- **Demo:** none
- **Interview questions:** 1) What are the main components involved when a Playwright test runs? 2) What is the difference between Playwright Library and Playwright Test? 3) Which part of the run is a separate OS process?
- **Sketchboard:** 1) The map: boxes for runner, workers, browser and reporters joined by arrows, plain labels. 2) The restaurant with a manager, three kitchens and a waiter.
- **3D scene (Three.js):** A map of a whole run: a runner block, worker towers, a box labelled "Playwright server" and browser blocks, joined by glowing wires that carry packets while the camera orbits.
- **Docs:** https://playwright.dev/docs/library · https://playwright.dev/docs/test-parallel · https://playwright.dev/docs/test-retries
- **VERIFY:** The research file supports only: workers are OS processes, each with its own browser; Library versus Test. The client/server split, the driver, and whether the server runs inside the worker process or as its own process are not in it. Read the microsoft/playwright repository (client, server and test-runner source and its docs) and capture a real process listing during a run in the repo before drawing any box beyond runner, worker and browser.
- **Real on screen:** A Mermaid component diagram of runner, workers and browser, drawn from playwright.config.ts and a real process listing captured during an Orderly run, with only the boxes that listing proves. Then https://playwright.dev/docs/library at the part comparing Library and Test, and https://playwright.dev/docs/test-parallel at the worker processes part.
- **Story beat:** At two in the morning the Orderly build is red, and before opening the trace the on-call engineer sketches who takes part in a run.

#### 30.2 From `npx playwright test` to a list of tests
- **Type:** demo · **Length:** 6 min
- **Goal:** Explain what the runner does before any test starts: load the config, transform TypeScript, collect tests with `testMatch`, and multiply them by `projects`.
- **Why:** "My test was not found" and "it ran three times" are collection questions. Guessing wastes time when `--list` shows the answer without running anything.
- **Real example:** The Orderly suite listed with `--list`, with a setup project and its `dependencies` appearing first.
- **Analogy:** A school timetable is drawn up for every class before the first bell rings.
- **Demo:** Browser: none needed, nothing launches yet · IDE: the config with `testDir`, `testMatch`, `projects` and `dependencies` · Run: `npx playwright test --list`, then the same with `--project`.
- **Interview questions:** 1) What does `--list` do and when do you use it? 2) Does Playwright type-check your TypeScript before running? 3) How do project dependencies change what runs first?
- **Sketchboard:** 1) A funnel: files go in, a list of tests times projects comes out. 2) A timetable grid with classes and rooms.
- **3D scene (Three.js):** A start button drops into the runner, which reads a settings card, scans a shelf of files, and lays out a long row of test cards labelled "test list".
- **Docs:** https://playwright.dev/docs/test-configuration · https://playwright.dev/docs/test-projects · https://playwright.dev/docs/test-typescript · https://playwright.dev/docs/test-cli
- **VERIFY:** The exact order of config load, `globalSetup`, `webServer` start and test collection, and which process imports the test files, are not in the research file. Read the runner source in microsoft/playwright and confirm with a real run that logs each stage.
- **Real on screen:** https://playwright.dev/docs/test-projects at the dependencies part, playwright.config.ts in the IDE, and the real terminal of `npx playwright test --list` and the same with `--project`, setup tests listed first. A Mermaid sequence diagram of config load and collection, drawn only with the stages the logged run confirms.
- **Story beat:** The red build at two in the morning says a test was not found, so we ask the runner what it collected first.

#### 30.3 The scheduler and worker processes
- **Type:** demo · **Length:** 6 min
- **Goal:** Explain how tests are spread over worker processes: files in parallel, tests in a file in order in one worker, and what `fullyParallel` and `workers` change.
- **Why:** Workers cannot talk to each other, so a module-level variable is not shared state. Knowing this stops the tempting "cache it in a global" design.
- **Real example:** Orderly's customers and orders files run on two workers; a timeline shows one lane per worker.
- **Analogy:** Supermarket checkouts: one queue manager, several tills, and each till serves its own line.
- **Demo:** Browser: two headed browsers side by side · IDE: `workers`, `fullyParallel`, `testInfo.workerIndex` and `testInfo.parallelIndex` printed from a test · Run: the `perfetto` reporter timeline with a lane per worker.
- **Interview questions:** 1) What is a worker in Playwright Test? 2) What is the difference between `workerIndex` and `parallelIndex`? 3) Why can two tests in different files not share a variable?
- **Sketchboard:** 1) A queue manager handing groups of tests to three tills. 2) Two lanes on a timeline with test blocks.
- **3D scene (Three.js):** A scheduler block deals test cards into worker towers like a card dealer. When a tower finishes it raises a flag labelled "free" and receives the next card.
- **Docs:** https://playwright.dev/docs/test-parallel · https://playwright.dev/docs/test-reporters
- **VERIFY:** How the runner groups tests, sends them to a worker and decides when a worker is reused or replaced (beyond "after a failure") is not in the research file. Read the dispatcher and worker source in microsoft/playwright and capture a real run log in the repo.
- **Real on screen:** https://playwright.dev/docs/test-parallel at the worker index part, two headed Chromium windows side by side on Orderly /customers and /orders, the terminal printing workerIndex and parallelIndex, and the real perfetto timeline opened in the Perfetto UI with one lane per worker.
- **Story beat:** The incident log shows two workers touching the same customer, so we learn how the scheduler deals tests out.

#### 30.4 One test's life: fixtures, hooks, body, teardown
- **Type:** demo · **Length:** 6 min
- **Goal:** List, in order, what runs for one test: worker fixtures, `beforeAll`, test fixtures, `beforeEach`, the body, then teardown in reverse.
- **Why:** Timeouts and "why did setup run again" only make sense with the order in mind. The test timeout covers the test function, fixture setups and `beforeEach` hooks, which surprises people.
- **Real example:** An Orderly orders test with one worker fixture and two test fixtures, each logging when it starts and ends.
- **Analogy:** A flight: checks before boarding, the flight itself, and the same crew closes everything in reverse on landing.
- **Demo:** Browser: the orders page during the body · IDE: a fixture file with a worker-scoped and a test-scoped fixture, and the hooks · Run: UI Mode steps showing the order, and the fixture a test did not ask for never starting.
- **Interview questions:** 1) In what order do fixtures and hooks run? 2) What does the test timeout include? 3) What does "fixtures are lazy" mean?
- **Sketchboard:** 1) A timeline with nested brackets: worker, test, body. 2) Boarding checks, flight, landing checks.
- **3D scene (Three.js):** One test card travels a timeline through bands labelled "fixtures", "hooks", "body" and "teardown", picking up tools at the start and handing them back at the end.
- **Docs:** https://playwright.dev/docs/test-fixtures · https://playwright.dev/docs/test-timeouts
- **Real on screen:** https://playwright.dev/docs/test-timeouts at the part on what the test timeout covers, the fixture file in the IDE, and UI Mode on the Orderly orders test with fixture and hook steps in order. A UML sequence diagram of worker fixture, hooks, body and teardown, matched against the logged start and end lines.
- **Story beat:** The failing order test from the night timed out in setup, not in its body, and the fixture order explains why.

#### 30.5 Browser, context, page, frame: the object model
- **Type:** demo · **Length:** 5 min
- **Goal:** Describe the four nested objects and which fixture gives each one: `browser` shared across tests in a worker, a fresh `context` and `page` per test, and frames inside a page.
- **Why:** Isolation comes from a new browser context per test, not a new browser. Starting from scratch is cheap, so cleaning up between tests is the worse choice.
- **Real example:** Orderly admin and viewer in two contexts in one test; the embedded payment form as a frame inside the page.
- **Analogy:** A building (browser), separate flats with their own keys (contexts), rooms (pages) and a window into the next house (frame).
- **Demo:** Browser: two windows with different signed-in users · IDE: a test that uses the `browser` fixture to open two contexts and reads `page.frames()` · Run: the trace showing two pages in one test.
- **Interview questions:** 1) How does Playwright isolate tests from each other? 2) What is the difference between a browser and a browser context? 3) Where do cookies live: browser, context or page?
- **Sketchboard:** 1) Nested boxes: building, flats, rooms, a window. 2) Two flats with different name plates on the doors.
- **3D scene (Three.js):** Nested glass boxes: a "browser" box holds "context" rooms, each room holds "page" panes, each page holds smaller "frame" panes, and the camera dives in layer by layer.
- **Docs:** https://playwright.dev/docs/browser-contexts · https://playwright.dev/docs/pages · https://playwright.dev/docs/frames
- **Real on screen:** https://playwright.dev/docs/browser-contexts at the isolation part, two Chrome windows signed in as admin and viewer on Orderly, the DevTools Application panel showing each context's own session cookie, and the real trace with two pages in one test plus the payment frame from /playground/frames.
- **Story beat:** Overnight an admin and a viewer seemed to share data in a test, so we open the object model to see where cookies live.

#### 30.6 What happens on `page.click()`
- **Type:** concept · **Length:** 7 min
- **Goal:** Describe the journey of one click: test code, the Playwright client, the server or driver, the browser, and the answer coming back, and say where auto-wait happens.
- **Why:** "Auto-wait" sounds like magic until you know it is a loop of checks done close to the browser, not a sleep in your test. That is why adding waits in test code is the wrong fix.
- **Real example:** Clicking the save button on Orderly's order form while a spinner still covers it.
- **Analogy:** Ordering by phone: you ask once, the shop assistant keeps checking the shelf, and calls back only when the item is in the bag.
- **Demo:** none
- **Interview questions:** 1) What does Playwright check before it clicks? 2) Where does auto-waiting happen? 3) Why does a locator not go stale?
- **Sketchboard:** 1) Four boxes in a row with one arrow out and one arrow back, and a small loop of checks at the browser end. 2) A customer on the phone, an assistant at a shelf.
- **3D scene (Three.js):** A packet labelled "click" leaves the test block, crosses a wire labelled "protocol" to the Playwright server, passes check gates, lands as a dot on a button in the browser, and a reply returns.
- **Docs:** https://playwright.dev/docs/actionability · https://playwright.dev/docs/locators · https://playwright.dev/docs/browsers
- **VERIFY:** The research file supports the six actionability checks, strictness, locators re-resolving on each use, and that Firefox and WebKit builds rely on patches. It does not describe the client/server split, the transport (pipe or WebSocket), CDP as the Chromium protocol, or in which component the checks and retries run. Read the microsoft/playwright repository source and docs, and back each hop with the captured `DEBUG=pw:api` and `DEBUG=pw:protocol` log from 30.7. Script nothing from memory.
- **Real on screen:** https://playwright.dev/docs/actionability at the table of checks, then Orderly /orders/new in Chrome with the spinner covering the save button, and the captured `DEBUG=pw:api` log from 30.7 with its waiting lines highlighted. Only hops that the log and the microsoft/playwright source confirm are drawn.
- **Story beat:** The incident is a click that never landed under a spinner, so we follow one click to the browser and back.

#### 30.7 Follow the request: one UI action, from a captured log
- **Type:** demo · **Length:** 7 min
- **Goal:** Read a real debug log of one click and point to each hop from 30.6 in it.
- **Why:** A diagram is a claim; a log is evidence. Learners who have read one log can read the call log in any failure message.
- **Real example:** One click on "create customer" on Orderly, logged with API logs on.
- **Analogy:** Tracking a parcel: every scan at every depot is on the tracking page, in order.
- **Demo:** Browser: the customers page, one click · IDE: the log file committed in the repo, opened beside the test · Run: `DEBUG=pw:api npx playwright test` on one test, then the same call log inside the trace.
- **Interview questions:** 1) How do you see what Playwright did under the hood for one action? 2) What does the call log in an error message tell you? 3) What is `DEBUG=pw:api` for?
- **Sketchboard:** 1) A parcel route with five depots and a scan mark at each. 2) The 30.6 row of boxes with a highlighter over one hop.
- **3D scene (Three.js):** The same journey replayed slowly from a captured log: each hop between "test", "server" and "browser" lights a numbered marker on a timeline below.
- **Docs:** https://playwright.dev/docs/debug · https://playwright.dev/docs/ci
- **VERIFY:** `DEBUG=pw:api` and `DEBUG=pw:browser` are in the research file; `DEBUG=pw:protocol` is not. Confirm the channel name and log format in the microsoft/playwright source, capture the real log on 1.66 into the repo, and label hops only as the log shows them.
- **Real on screen:** The real terminal of `DEBUG=pw:api npx playwright test` on one Orderly test, the committed log file opened beside the test in the IDE, the same call log inside the trace viewer, and https://playwright.dev/docs/debug at its verbose API logs part. Hop labels follow only what the captured log prints.
- **Story beat:** The failure message from the night carries a call log, and reading one captured log line by line turns guesswork into evidence.

#### 30.8 Follow the request: an API test, with no browser
- **Type:** demo · **Length:** 7 min
- **Goal:** Explain how an API test runs: `APIRequestContext` sends HTTP(S) from Node.js without a page, and show it beside the UI test from 30.7.
- **Why:** People assume Playwright always drives a browser. Knowing the API path is shorter explains why API tests are fast and why API setup beats UI setup.
- **Real example:** Create an Orderly customer with the `request` fixture, then the same customer through the form; both runs side by side.
- **Analogy:** Phoning the kitchen directly instead of walking through the dining room.
- **Demo:** Browser: stays closed for the API test, opens for the UI test · IDE: the two tests side by side · Run: both with API logs on, durations compared in the report.
- **Interview questions:** 1) Does a Playwright API test start a browser? 2) What is the difference between `page.request` and the `request` fixture? 3) Why prepare test data through the API?
- **Sketchboard:** 1) Two routes on the map: a short one that skips the browser, a long one through it. 2) A phone line straight to the kitchen.
- **3D scene (Three.js):** A test block sends a packet through a Playwright box straight to a server tower, while the browser blocks stay dark under a label reading "not needed".
- **Docs:** https://playwright.dev/docs/api-testing · https://playwright.dev/docs/api/class-apirequestcontext
- **VERIFY:** The research file states requests are sent from Node.js without a page and that non-auto fixtures are lazy. Confirm on a real run (process list plus `DEBUG=pw:browser`) that no browser starts when only `request` is used, and read the microsoft/playwright source for whether these calls pass through the same client/server channel as browser calls.
- **Real on screen:** https://playwright.dev/docs/api-testing at the part on sending requests from Node.js, the two tests side by side in the IDE, the HTML report comparing their durations, and Orderly /api/docs at the customers endpoint. A process listing showing no browser appears only once the real run confirms it.
- **Story beat:** To rule out the UI during the incident, we recreate the broken customer through the API, where no browser should be needed.

#### 30.9 Where traces, videos, screenshots and reports come from
- **Type:** demo · **Length:** 6 min
- **Goal:** Say which artifact is produced when: `trace`, `video` and `screenshot` during the test into the output directory, and reports at the end from reporter events.
- **Why:** When an artifact is missing, you need to know who should have made it. Videos, for example, are saved only when the browser context closes.
- **Real example:** One failing Orderly test with `trace`, `video` and `screenshot` on; we open `test-results` and `playwright-report` and match each file to its maker.
- **Analogy:** A football match: cameras record during play, the match report is written after the whistle.
- **Demo:** Browser: the failing step · IDE: the `use` block and a tiny reporter with `onTestEnd` and `onEnd` · Run: the folders after the run, then `npx playwright show-report`.
- **Interview questions:** 1) Where does Playwright store traces and videos? 2) When is a video file written? 3) What is the difference between an artifact and a report?
- **Sketchboard:** 1) The map with a camera at the browser and a notebook at the runner. 2) Cameras during a match, a writer after it.
- **3D scene (Three.js):** Recorders labelled "trace", "video" and "screenshot" clip onto a browser block, and as the run ends their outputs flow down into one shelf labelled "report".
- **Docs:** https://playwright.dev/docs/test-use-options · https://playwright.dev/docs/videos · https://playwright.dev/docs/test-reporters · https://playwright.dev/docs/api/class-reporter
- **VERIFY:** Which process records the trace and screenshot, and which process runs reporters, is not stated in the research file. Read the tracing and reporter source in microsoft/playwright and confirm with a real run before placing them on the map.
- **Real on screen:** https://playwright.dev/docs/videos at the part saying videos are saved when the context closes, the real test-results and playwright-report folders in the IDE after a failing Orderly run, each file matched to its maker, then the report opened with `npx playwright show-report`.
- **Story beat:** The incident trace is missing for one test, so we find out who should have written each artifact, and when.

#### 30.10 What a failure does to a worker
- **Type:** demo · **Length:** 5 min
- **Goal:** Explain that any test failure discards the whole worker process with its browser, a new worker starts, and `beforeAll` runs again there.
- **Why:** A clean worker protects later tests from a broken state. It also means `beforeAll` is not "once per file", so expensive setup there can run twice.
- **Real example:** An Orderly file with a `beforeAll` that logs, three tests, the second one failing; then the same with `retries`.
- **Analogy:** After a spill in a lab, the bench is cleared and a clean one is set up before the next experiment.
- **Demo:** Browser: the browser closing and a new one opening · IDE: the file with the logging `beforeAll` and `testInfo.retry` · Run: terminal showing two worker indexes and the hook running twice; result marked flaky on retry.
- **Interview questions:** 1) What happens to the worker when a test fails? 2) Can `beforeAll` run more than once? 3) What do "passed", "flaky" and "failed" mean?
- **Sketchboard:** 1) A worker box crossed out, a fresh one beside it taking the remaining tests. 2) A lab bench being replaced.
- **3D scene (Three.js):** A worker tower runs a red test card and shuts down. Its remaining cards pass to a new tower that rises beside it, labelled "fresh worker".
- **Docs:** https://playwright.dev/docs/test-retries · https://playwright.dev/docs/test-parallel
- **VERIFY:** re-read docs for 1.66: `retryStrategy: 'deferred'` and conditional `retries` rules came from the GitHub release only. Confirm how each strategy changes where the retry runs before mentioning them.
- **Real on screen:** https://playwright.dev/docs/test-retries at the part on discarding the worker after a failure, the real terminal showing two worker indexes and the beforeAll log printed twice, the headed browser closing and reopening, and the HTML report marking the retried Orderly test flaky.
- **Story beat:** The log from the night shows setup running twice in one file, and a failed test discarding its worker is the reason.

#### 30.11 The same picture, stretched: remote browsers and sharded CI
- **Type:** demo · **Length:** 7 min
- **Goal:** Redraw the map with the browser on another machine (`browserType.connect()`, `run-server`, `connectOverCDP()`), and with the suite split across machines by `--shard`.
- **Why:** Cloud grids and big CI runs are not new tools; they move one box. Seeing that keeps learners from treating a grid as a black box.
- **Real example:** Orderly tests on the laptop driving a browser inside the Playwright Docker image; then a two-shard run merged into one report.
- **Analogy:** The same kitchen team, but the stove is in another building and orders travel by intercom.
- **Demo:** Browser: none on the laptop, it runs in the container · IDE: the Docker command and `PW_TEST_CONNECT_WS_ENDPOINT` · Run: the test passing against the remote browser; two shard runs and `npx playwright merge-reports`.
- **Interview questions:** 1) How do you run tests against a browser on another machine? 2) What is the difference between `connect` and `connectOverCDP`? 3) How does sharding differ from workers?
- **Sketchboard:** 1) The map with the browser box moved across a dotted line to another machine. 2) Three copies of the map, one per shard, feeding one report.
- **3D scene (Three.js):** The whole run map stretches: worker towers move onto distant machines labelled "shard", browser blocks move into a remote cloud, and glowing wires still link them all.
- **Docs:** https://playwright.dev/docs/docker · https://playwright.dev/docs/api/class-browsertype · https://playwright.dev/docs/test-sharding
- **VERIFY:** The research file supports `run-server`, `PW_TEST_CONNECT_WS_ENDPOINT`, the version-match rule and that `connectOverCDP()` uses the Chrome DevTools Protocol. The fidelity difference between `connect` and `connectOverCDP`, `launchServer` details and how each cloud grid connects must be read from the BrowserType API page, the microsoft/playwright source and `research/04-integrations.md` sections 3 and 4. Also re-read docs for 1.66 (`launchOptions`, `allowedHosts`, new `connectOverCDP()` URLs).
- **Real on screen:** https://playwright.dev/docs/docker at the remote connection part, the Playwright container running in the terminal, the Orderly test passing against it, then two shard runs and `npx playwright merge-reports` producing one HTML report. A UML deployment diagram of laptop, container and shards, drawn from playwright.config.ts.
- **Story beat:** The incident only happens on CI machines, so we stretch the same map until the browser and the shards live elsewhere.

#### 30.12 Interview corner: how Playwright works
- **Type:** interview · **Length:** 6 min
- **Goal:** Answer the architecture questions an interviewer asks, in your own words, using the one map.
- **Why:** Interviewers use "what happens when you run a test" to separate people who understand the tool from people who copy code.
- **Real example:** The Orderly customers test and the API test from this section, used as the answer to every question.
- **Analogy:** Giving directions in your own town: you do not recite, you picture the streets.
- **Demo:** none
- **Interview questions:** 1) Walk me through what happens from `npx playwright test` to the report. 2) What happens when you call `page.click()`? 3) How is an API test executed differently from a UI test?
- **Sketchboard:** 1) The full map again with numbered stops, one per question. 2) A person pointing the way on a street corner.
- **3D scene (Three.js):** Recap: runner, workers, server and browsers assemble piece by piece into the full stack, each piece lighting up as its interview question is named.
- **Docs:** https://playwright.dev/docs/test-parallel · https://playwright.dev/docs/test-retries · https://playwright.dev/docs/api-testing
- **VERIFY:** Every answer card must use only what 30.1 to 30.11 verified against the microsoft/playwright source and the captured logs.
- **Real on screen:** Five to ten second clips from this section, one per card: the process listing, the `DEBUG=pw:api` log, the API test run, the worker restart in the terminal and the merged shard report, each beside the Mermaid map from 30.1 with its stop highlighted.
- **Story beat:** The incident is closed, and the engineer explains in the review what happened underneath, just as an interviewer will ask.

### Section 31: Debugging and the trace viewer  (9 lectures, about 54 min)
The learner gets one repeatable method for any failing test and learns to read a trace fully. By the end they have fixed seven real failures on Orderly using only the trace, and know how agents open the same data.

#### 31.1 A debugging method: reproduce, isolate, observe, fix, prove
- **Type:** concept · **Length:** 5 min
- **Goal:** Apply five steps to any failure and pick the right tool for each: UI Mode or the VS Code debugger locally, the trace viewer for CI.
- **Why:** Without a method people change things until the test goes green, often by adding a sleep. A method finds the cause, and "prove" stops the bug returning.
- **Real example:** A red Orderly order test from CI, walked through the five steps without touching code yet.
- **Analogy:** A doctor: listen to the symptom, examine, test, treat, then check the patient again.
- **Demo:** none
- **Interview questions:** 1) How do you approach a test that fails only on CI? 2) How do you prove a flaky test is fixed? 3) Why is raising a timeout not a fix?
- **Sketchboard:** 1) Five stepping stones across a stream, each with a one-word label. 2) A doctor with a patient and a checklist.
- **Docs:** https://playwright.dev/docs/debug · https://playwright.dev/docs/best-practices · https://playwright.dev/docs/test-ui-mode
- **Real on screen:** A real red Orderly order test on the course repo's GitHub Actions run page, then https://playwright.dev/docs/debug at its overview of debugging tools, and short real clips of UI Mode and the VS Code debugger paused at a breakpoint on the same test.
- **Story beat:** The red build from the night gets a calm, five-step method before anyone edits a line of code.

#### 31.2 Trace modes: all seven and where to use each
- **Type:** demo · **Length:** 6 min
- **Goal:** Choose between `'off'`, `'on'`, `'retain-on-failure'`, `'retain-on-first-failure'`, `'retain-on-failure-and-retries'`, `'on-first-retry'` and `'on-all-retries'` for local runs and CI.
- **Why:** `'on'` everywhere is tempting but the docs call it performance heavy. `'on-first-retry'` gives nothing when `retries` is 0, which catches many teams out.
- **Real example:** One flaky Orderly test run with `retries: 2` under three modes; we count the trace files each leaves.
- **Analogy:** A dashcam: always saving, saving only after a crash, or switching on only for the second attempt.
- **Demo:** Browser: none needed · IDE: the `trace` option in `use`, and the object form with `snapshots` · Run: `--trace` on the command line, then the output folder per mode.
- **Interview questions:** 1) Which trace mode do you use on CI and why? 2) Why is `trace: 'on'` discouraged? 3) What does `'on-first-retry'` record when retries are off?
- **Sketchboard:** 1) Seven switches on a panel, grouped as always, on failure, on retry. 2) A dashcam with three settings.
- **3D scene (Three.js):** A row of switches with plain mode names such as "always", "never" and "first retry" turns a recorder on or off above a row of test runs.
- **Docs:** https://playwright.dev/docs/test-use-options · https://playwright.dev/docs/trace-viewer · https://playwright.dev/docs/api/class-testoptions
- **VERIFY:** The research file lists the seven modes but not the per-mode table (what is recorded and kept with `retries: 2`). Copy that table from the test-use-options page and confirm each row with a real run.
- **Real on screen:** https://playwright.dev/docs/test-use-options at the trace modes table, the trace option in the IDE, the terminal running with `--trace`, and the real test-results folder after each mode, trace files counted for a flaky Orderly test with two retries.
- **Story beat:** Last night's run kept no trace because retries were off, and the trace mode setting is why.

#### 31.3 Anatomy of a trace
- **Type:** demo · **Length:** 7 min
- **Goal:** Use every panel: actions and timeline, Before, Action and After snapshots, Source, Call, Log, Errors, Console, Network, Attachments and Metadata, plus the aria view.
- **Why:** Most people look at the screenshot strip and stop. The answer is usually in Log, Network or the After snapshot, which you can inspect with DevTools.
- **Real example:** A trace of an Orderly order being created, including a failed API call visible in Network.
- **Analogy:** A flight recorder: instruments, voice and position, all on one clock.
- **Demo:** Browser: the trace viewer itself, panel by panel · IDE: the test line highlighted from Source · Run: double-click an action to filter console and network to its time range.
- **Interview questions:** 1) What does a Playwright trace contain? 2) What is the difference between the Before, Action and After snapshots? 3) How do you find the network call an action caused?
- **Sketchboard:** 1) A dashboard with labeled dials: actions, snapshots, network, console, source. 2) A flight recorder box with three tapes.
- **3D scene (Three.js):** A long timeline of actions with film-strip frames above and a network lane below. One action opens a side panel showing "before" and "after" frames.
- **Docs:** https://playwright.dev/docs/trace-viewer · https://playwright.dev/docs/test-ui-mode · https://playwright.dev/docs/release-notes
- **VERIFY:** The "Display Aria" mode and `snapshots: { dom, aria, screen }` are in the 1.63 release notes only, and "Blink" mode is 1.66 from the GitHub release. Re-read docs for 1.66 and confirm both in the real viewer.
- **Real on screen:** The real trace viewer on an Orderly order-creation trace, panel by panel: actions, Before and After snapshots, Source, Call, Log, Errors, Console, and Network with the failed API call, the After snapshot inspected with DevTools. https://playwright.dev/docs/trace-viewer for the panel list. Aria view only if confirmed on 1.66.
- **Story beat:** The trace from the night holds the answer, so we learn to read every panel of it, not only the screenshots.

#### 31.4 Opening a trace: the report, `show-trace`, trace.playwright.dev
- **Type:** demo · **Length:** 5 min
- **Goal:** Open a trace three ways: from the HTML report, with `npx playwright show-trace`, and by dropping the file on trace.playwright.dev.
- **Why:** On CI the trace is a zip inside an artifact, and people get stuck at "how do I open this". Traces can hold tokens, so where you open and share them matters.
- **Real example:** A `trace.zip` downloaded from a failed Orderly CI run.
- **Analogy:** One film, three ways to watch: at the cinema, at home, or streamed.
- **Demo:** Browser: the report's trace icon, then trace.playwright.dev with the file dropped in · IDE: none · Run: `npx playwright show-report` and `npx playwright show-trace` on the zip.
- **Interview questions:** 1) How do you open a trace from a CI run? 2) Does trace.playwright.dev upload your trace? 3) Why should you be careful sharing traces?
- **Sketchboard:** 1) One sealed envelope and three doors to open it. 2) A cinema, a sofa and a phone.
- **3D scene (Three.js):** A trace cassette travels three paths, from the report page, from a local player and into a browser tab, and each path ends at the same timeline view.
- **Docs:** https://playwright.dev/docs/trace-viewer · https://playwright.dev/docs/trace-viewer-intro · https://playwright.dev/docs/ci-intro
- **Real on screen:** https://playwright.dev/docs/trace-viewer-intro at the opening the trace part, the trace icon in the Orderly HTML report, the terminal running `npx playwright show-report` and `npx playwright show-trace` on the downloaded zip, and https://trace.playwright.dev with the file dropped in.
- **Story beat:** The on-call engineer has a trace zip from CI and needs it open within a minute, on any machine.

#### 31.5 Lab 1: a bad locator and a strictness violation
- **Type:** demo · **Length:** 7 min
- **Goal:** Diagnose "element not found" and "strict mode violation" from the trace alone and fix both the right way.
- **Why:** The tempting fixes are a longer timeout and `.first()`. The docs say `first()`, `last()` and `nth()` are not recommended for opting out of strictness; scope the locator instead.
- **Real example:** On Orderly's buggy build, a button label changes and a second matching button appears in the customers table.
- **Analogy:** A courier with a vague address: no such house, or two houses with the same number.
- **Demo:** Browser: the After snapshot with Pick locator showing zero and then two matches · IDE: the page object line, fixed with a role locator and `filter` · Run: red run, trace, fix, green run.
- **Interview questions:** 1) What is a strict mode violation? 2) Why is `.first()` a poor fix for it? 3) How do you check a locator against a trace?
- **Sketchboard:** 1) A courier in front of an empty plot, then in front of two identical doors. 2) A magnifying glass narrowing from a street to one door.
- **Docs:** https://playwright.dev/docs/locators · https://playwright.dev/docs/trace-viewer
- **VERIFY:** The buggy build's planted defects are not listed in the research file. The app must really produce each lab failure in 31.5 to 31.7, and each red and green run is captured from the repo.
- **Real on screen:** The real trace of a red run against Orderly's buggy build, the After snapshot with Pick locator showing zero and then two matches on /customers, https://playwright.dev/docs/locators at the strictness part, then the page object fix in the IDE and the green rerun in the terminal.
- **Story beat:** One of the night's failures is a locator, and the trace alone shows whether the button vanished or doubled.

#### 31.6 Lab 2: a race with a toast and the wrong kind of assertion
- **Type:** demo · **Length:** 7 min
- **Goal:** Spot a timing race and a non-retrying assertion in a trace, and replace both with web-first assertions.
- **Why:** `expect(await locator.isVisible()).toBe(true)` reads the page once and does not wait. It passes on a fast laptop and fails on CI, which makes people blame CI.
- **Real example:** Orderly's toast that disappears after saving an order: one test checks it too late, another checks it once and too early.
- **Analogy:** Glancing at a traffic light once versus watching until it turns green.
- **Demo:** Browser: the timeline showing the toast present for a short range · IDE: the two bad assertions, then `await expect(locator).toBeVisible()` · Run: `--repeat-each` to show the flake, then to prove the fix.
- **Interview questions:** 1) What is a web-first assertion? 2) Why is `isVisible()` inside `expect` flaky? 3) How do you reproduce a flaky test locally?
- **Sketchboard:** 1) A timeline bar with a short toast block and two check marks landing outside it. 2) A driver glancing once at a traffic light.
- **Docs:** https://playwright.dev/docs/test-assertions · https://playwright.dev/docs/best-practices · https://playwright.dev/docs/test-cli
- **Real on screen:** The trace timeline showing Orderly's save toast visible for a short range, https://playwright.dev/docs/test-assertions at the auto-retrying assertions part, the two bad assertions and the fix in the IDE, and real terminal runs with `--repeat-each` before and after.
- **Story beat:** Another failure from the night passes on the laptop and fails on CI, and a toast that vanishes fast is the suspect.

#### 31.7 Lab 3: a network failure, a time-dependent test and a data collision
- **Type:** demo · **Length:** 7 min
- **Goal:** Tell three non-locator causes apart from the trace: a failed request, a test that depends on today's date, and two tests fighting over the same data.
- **Why:** These look like "random" failures, so they get retried instead of fixed. The trace's Network panel, snapshots and worker details name the cause.
- **Real example:** Orderly's fault switch returning a 500, the "due in 3 days" label failing after a date change, and two workers editing the same customer.
- **Analogy:** Three reasons a letter never arrived: lost in the post, wrong date on it, or two people shared one mailbox.
- **Demo:** Browser: Network panel with the failed call; the snapshot with the wrong date · IDE: fixes with `page.clock.setFixedTime()` and a per-worker workspace · Run: red runs, then green on several workers.
- **Interview questions:** 1) How do you tell an app failure from a test failure? 2) How do you make a date-dependent test stable? 3) What causes failures only in parallel runs?
- **Sketchboard:** 1) Three envelopes: one torn, one with a calendar, one pulled by two hands. 2) One mailbox with two keys.
- **3D scene (Three.js):** Three stacked timelines: one with a missing network packet, one whose clock jumps, one where two lanes grab the same data crate. A red marker shows each fault.
- **Docs:** https://playwright.dev/docs/clock · https://playwright.dev/docs/network · https://playwright.dev/docs/test-parallel
- **Real on screen:** The trace Network panel with the 500 from Orderly's fault switch, the snapshot with the wrong due label on /orders, https://playwright.dev/docs/clock at the fixed time part, the per-worker workspace fix in the IDE, and green runs on several workers in the terminal.
- **Story beat:** The last three failures of the night look random, and the trace names a server error, a date and a data collision.

#### 31.8 Traces and debugging for agents: `--debug=cli` and `npx playwright trace`
- **Type:** demo · **Length:** 5 min
- **Goal:** Know that a coding agent can pause a test with `--debug=cli` and read a trace from the terminal with `npx playwright trace`, and what that is for.
- **Why:** An agent cannot click around the trace viewer. These commands give it the same evidence as text, so its fix is based on the trace and not on a guess.
- **Real example:** One of the lab failures on Orderly, handed to a coding agent with only the trace file.
- **Analogy:** Reading a match report aloud to someone who cannot watch the replay.
- **Demo:** Browser: none · IDE: the failing test · Run: the test paused with `--debug=cli` and its attach message, then `npx playwright trace` listing the actions of the lab trace.
- **Interview questions:** 1) How can an AI agent debug a Playwright test? 2) What does `--debug=cli` do differently from `--debug`? 3) Why give an agent the trace and not only the error?
- **Sketchboard:** 1) A robot reading a printed logbook while a person watches a screen showing one icon. 2) A commentator reading a match report.
- **3D scene (Three.js):** A robot reads a trace timeline frame by frame, pulling out plain cards labelled "step", "error" and "snapshot" and stacking them for a human reviewer.
- **Docs:** https://playwright.dev/docs/release-notes · https://playwright.dev/docs/test-cli · https://playwright.dev/agent-cli/introduction
- **VERIFY:** `npx playwright trace open|actions|action|snapshot|close` appears only in the 1.59 release notes. Confirm the exact subcommands and output on 1.66 with a real run before recording.
- **Real on screen:** A real coding agent session given only the lab trace: the prompt, the test paused with `--debug=cli` and its attach message, the `npx playwright trace` output limited to subcommands confirmed on 1.66, and the fix it proposed. https://playwright.dev/docs/release-notes at the 1.59 notes.
- **Story beat:** Near dawn the engineer hands the last failure to a coding agent, with the trace as its only evidence.

#### 31.9 Interview corner: debugging and traces
- **Type:** interview · **Length:** 5 min
- **Goal:** Explain your debugging method and the trace viewer with a real failure as the example.
- **Why:** "Tell me about a flaky test you fixed" is asked in most automation interviews; a method plus one true story is the best answer.
- **Real example:** The toast race and the data collision from the labs, told as short stories.
- **Analogy:** A detective explaining the case at the end: clue, reasoning, proof.
- **Demo:** none
- **Interview questions:** 1) A test passes locally and fails on CI. What do you do? 2) What is in a trace and which mode do you use on CI? 3) Describe a flaky test and how you proved the fix.
- **Sketchboard:** 1) A case board with three clues joined by string to one cause. 2) Five stepping stones from 31.1 with ticks.
- **Docs:** https://playwright.dev/docs/trace-viewer · https://playwright.dev/docs/debug · https://playwright.dev/docs/best-practices
- **Real on screen:** Five to ten second clips from the labs, one per card: the trace Network panel with the 500, the toast range on the timeline, the `--repeat-each` proof run and the trace-mode folders, with https://playwright.dev/docs/trace-viewer shown once.
- **Story beat:** The morning after the incident, the engineer retells the toast race and the data collision as short, true interview stories.

## Part 7: The enterprise framework

### Section 32: Framework design  (7 lectures, about 40 min)
The learner can explain what makes a test framework last for years and draw its layers with the one rule of each. By the end they can defend each design choice against the common alternatives and name the failure it prevents.

#### 32.1 What "enterprise-grade" means
- **Type:** concept · **Length:** 5 min
- **Goal:** Define the three pressures a framework must survive: many people, many years, many environments.
- **Why:** "Enterprise" is often read as "more patterns". The honest meaning is that a new person can add a test on day one and a UI change is fixed in one place.
- **Real example:** Orderly's suite in two years: forty contributors, three environments, the customers page redesigned twice.
- **Analogy:** A shared kitchen stays usable only if everything has one agreed place.
- **Demo:** none
- **Interview questions:** 1) What makes a test framework maintainable? 2) How do you design for several environments? 3) How would you judge a framework you inherit?
- **Sketchboard:** 1) Three weights pressing on one table: people, years, environments. 2) A shared kitchen with labeled shelves.
- **Docs:** https://playwright.dev/docs/best-practices · mobilewright-course `docs/ARCHITECTURE.md` (owner's earlier framework)
- **Real on screen:** https://playwright.dev/docs/best-practices at its opening principles, then a Mermaid component diagram of the planned Orderly framework layers, source kept in docs/diagrams, shown beside the real repo tree in the IDE as it stands today, and the owner's earlier docs/ARCHITECTURE.md from the mobilewright-course repo.
- **Story beat:** Orderly hires four more engineers, and a one-person suite must become something a newcomer can extend on day one.

#### 32.2 The layers and the one rule of each
- **Type:** concept · **Length:** 7 min
- **Goal:** Name the layers (config and env, API clients, component and page objects, flows, fixtures, test data, custom matchers, utilities, tests) and state one rule for each.
- **Why:** One rule per layer is easy to remember and easy to check in review. Long style guides are not read.
- **Real example:** "Create an order for a new customer" on Orderly, split across the layers: which line lives where.
- **Analogy:** A hospital: reception, lab, ward and pharmacy each do one job and hand over.
- **Demo:** none
- **Interview questions:** 1) What layers does your framework have? 2) Where do assertions belong and why? 3) What is the job of a fixture in a framework?
- **Sketchboard:** 1) A stack of labeled layers with one short rule beside each. 2) A hospital floor plan with four departments.
- **3D scene (Three.js):** A tall stack of glass floors labelled "tests", "flows", "pages", "components" and "clients" assembles from bottom to top, each floor with one rule card floating beside it.
- **Docs:** https://playwright.dev/docs/pom · https://playwright.dev/docs/test-fixtures · mobilewright-course `docs/ARCHITECTURE.md`
- **Real on screen:** A Mermaid component diagram of the layers with one rule each, source in docs/diagrams and name-checked against the framework folders, then those real folders in the IDE, and https://playwright.dev/docs/pom at its page object example.
- **Story beat:** With five people adding tests, the team agrees where every line of creating an order for a new customer lives.

#### 32.3 Dependency direction: who may import whom
- **Type:** concept · **Length:** 5 min
- **Goal:** State the import rule: a layer may import from layers below it, never above, and tests import only from fixtures.
- **Why:** Without a direction, helpers import page objects and page objects import tests, and one change breaks everything. A direction can also be enforced by a script.
- **Real example:** An Orderly flow that needs a customer: it may call a page object and a data builder, never a test file.
- **Analogy:** Water flows downhill; a pipe that pumps it back up needs a reason and a permit.
- **Demo:** none
- **Interview questions:** 1) How do you stop a framework turning into spaghetti? 2) What is a circular dependency and why does it hurt? 3) Why should tests import from one place?
- **Sketchboard:** 1) The layer stack with arrows pointing only downward and one upward arrow crossed out. 2) A hillside stream.
- **3D scene (Three.js):** The same floor stack with arrows that only point downward. An upward arrow tries to form, turns red and shatters under a label reading "not allowed".
- **Docs:** mobilewright-course `docs/ARCHITECTURE.md` ("The import rule") · https://playwright.dev/docs/test-fixtures
- **Real on screen:** A Mermaid component diagram with dependency arrows pointing down only, source in docs/diagrams and checked against the real imports, then the IDE showing a flow importing a page object and a data builder, and https://playwright.dev/docs/test-fixtures at the part on extending test with fixtures.
- **Story beat:** A new teammate's helper imports a test file, so the team writes down which way imports may flow.

#### 32.4 Page objects, component objects, tasks and helper functions: honest trade-offs
- **Type:** concept · **Length:** 7 min
- **Goal:** Compare four ways to organize UI code and say when each is the right choice.
- **Why:** Page objects alone repeat the table and the modal on every page; screenplay-style tasks solve big-team problems at a learning cost; plain functions are fine until they are not. We pick page plus component objects plus flows, and say what we give up.
- **Real example:** Orderly's customers table appears on three pages: one component object against three copies.
- **Analogy:** Furniture: built to measure, flat-pack modules, or a pile of planks; each suits a different house.
- **Demo:** none
- **Interview questions:** 1) What is the Page Object Model and what are its limits? 2) Page object or component object: how do you decide? 3) What is the Screenplay pattern and when would you not use it?
- **Sketchboard:** 1) Four columns with a strength and a weakness under each. 2) Three kinds of furniture in three rooms.
- **3D scene (Three.js):** Four building blocks labelled "page object", "component", "task" and "helper" turn on a turntable, each showing its strengths on one face and its costs on another.
- **Docs:** https://playwright.dev/docs/pom · mobilewright-course `docs/ARCHITECTURE.md` ("Five ways to organise")
- **Real on screen:** UML class diagrams of the customers page object and the customers table component with their real fields and methods, drawn from the framework's page and component files and shown beside them in the IDE, plus https://playwright.dev/docs/pom and the real customers table on Orderly /customers in Chrome.
- **Story beat:** Three engineers each wrote their own customers-table code, and the team must choose one shape for UI code.

#### 32.5 What goes wrong in real frameworks
- **Type:** concept · **Length:** 6 min
- **Goal:** Recognize five common failures: god page objects, scattered assertions, sleeps, shared state, and inheritance chains.
- **Why:** Each one starts as a shortcut that works today. Naming them lets a reviewer say "this is a god object" and point to the rule, with no argument about taste.
- **Real example:** One oversized Orderly page object shown as a shape, then split into a page and three components.
- **Analogy:** A junk drawer: every item made sense on the day it went in.
- **Demo:** none
- **Interview questions:** 1) What anti-patterns have you seen in test frameworks? 2) Why is `waitForTimeout` a problem? 3) Why prefer composition over a base-page inheritance chain?
- **Sketchboard:** 1) Five warning signs, each with a small drawing: a giant box, scattered pins, a sleeping clock, tangled hands, a tall ladder. 2) An overfull drawer.
- **Docs:** https://playwright.dev/docs/best-practices · https://playwright.dev/docs/api/class-page · mobilewright-course `docs/BEST-PRACTICES.md`
- **Real on screen:** https://playwright.dev/docs/api/class-page at the deprecated waitForTimeout entry, a UML class diagram of one oversized Orderly page object and the same split into a page and three components, both drawn from repo files at the rendered commit, and https://playwright.dev/docs/best-practices.
- **Story beat:** Code review on the growing team keeps turning into arguments about taste, so the team names five failure patterns.

#### 32.6 Folder structure and naming
- **Type:** demo · **Length:** 5 min
- **Goal:** Lay out the repository so that the folder tells you the layer, and name files, classes, fixtures and tests by one convention.
- **Why:** People find code by guessing its path. If the guess is right the first time, they reuse; if not, they write a duplicate.
- **Real example:** The planned Orderly framework tree: one folder per layer under the source folder, tests grouped by feature.
- **Analogy:** A library: you find the book from the shelf label without asking the librarian.
- **Demo:** Browser: none · IDE: the empty folder tree with a short note in each folder, and the "where does X go" table · Run: `npx playwright test --list` on the skeleton to show it loads.
- **Interview questions:** 1) How do you structure a Playwright project? 2) How do you name tests so a failure explains itself? 3) Group tests by feature or by type: which and why?
- **Sketchboard:** 1) A tree of labeled drawers, one per layer. 2) Library shelves with signs.
- **Docs:** https://playwright.dev/docs/test-configuration · mobilewright-course `docs/ARCHITECTURE.md` ("Where does X go?")
- **Real on screen:** The real framework skeleton in the IDE explorer with a note in each folder and the where-does-X-go table, the terminal running `npx playwright test --list` on it, and https://playwright.dev/docs/test-configuration at the testDir and testMatch part. A Mermaid component diagram maps each folder to its layer.
- **Story beat:** The fifth engineer joins and finds code by guessing paths, so the folders must tell the layer.

#### 32.7 Interview corner: framework design
- **Type:** interview · **Length:** 5 min
- **Goal:** Describe a framework design in two minutes: layers, rules, direction, and the trade-offs chosen.
- **Why:** "Describe your framework" is the most common senior automation question, and most answers are a list of tools.
- **Real example:** The Orderly design from this section as the spoken answer.
- **Analogy:** An architect's one-page plan: rooms, doors, and why the stairs are where they are.
- **Demo:** none
- **Interview questions:** 1) Describe the architecture of your test framework. 2) Why did you choose this pattern over Screenplay or plain functions? 3) What would you change first in a messy framework?
- **Sketchboard:** 1) The layer stack with arrows, drawn as a floor plan. 2) An architect holding a single sheet.
- **Docs:** https://playwright.dev/docs/pom · https://playwright.dev/docs/best-practices
- **Real on screen:** The Mermaid layer diagram and the customers page object class diagram from this section, each beside its real files in the IDE, then five to ten second clips of https://playwright.dev/docs/pom and the framework tree, one per card.
- **Story beat:** A new lead asks the team to describe the Orderly framework in two minutes, which is exactly the interview question.

### Section 33: Building the framework layer by layer  (15 lectures, about 88 min)
The learner builds the Orderly framework from the bottom layer up, one or two layers per lecture, every file taken from the course repo. By the end one import gives a test its pages, flows, API clients, data and matchers, and the whole thing type-checks.

#### 33.1 Typed env and config with validation
- **Type:** demo · **Length:** 6 min
- **Goal:** Build one module that reads the environment, validates it with a Zod schema and exports a typed object used by the config.
- **Why:** Reading `process.env` all over the code gives "undefined" at minute ten of a run. One validated module fails at start-up and names the missing variable.
- **Real example:** Orderly's base URL, API token and environment name for local and staging.
- **Analogy:** A boarding gate: papers are checked once at the door, not at every seat.
- **Demo:** Browser: none · IDE: the env module, the example env file and `playwright.config.ts` reading it · Run: a run with a missing variable failing at once with a clear message, then a green run.
- **Interview questions:** 1) How do you manage environment configuration? 2) Why validate config at start-up? 3) Where should secrets live?
- **Sketchboard:** 1) One gate with a guard checking papers; many seats behind it. 2) A single tap feeding labeled pipes.
- **Docs:** https://playwright.dev/docs/test-parameterize · https://playwright.dev/docs/test-configuration · `research/04-integrations.md` section 9 (Zod)
- **VERIFY:** Zod is at 4.6.7 and v3 examples need changes. Read the Zod 4 docs and write the schema from them, not from memory.
- **Real on screen:** A Mermaid component diagram placing the env module in the config layer, drawn from that module and playwright.config.ts, then both files and the example env file in the IDE, the real terminal failing at start-up with the variable named, then green, and https://playwright.dev/docs/test-parameterize at its environment variables part.
- **Story beat:** A teammate's staging run failed at minute ten with an undefined URL, so configuration gets one checked entrance.

#### 33.2 A base API client
- **Type:** demo · **Length:** 6 min
- **Goal:** Wrap `APIRequestContext` in a small client that sets the base URL and auth once and returns status and body in one shape.
- **Why:** Calling `request.post` in every test repeats headers and error handling. A thin client keeps one place for them, without hiding the status code from tests.
- **Real example:** Orderly's bearer-token API: one client, a call to the health endpoint, a call that returns a 422.
- **Analogy:** A hotel switchboard: every call goes through one operator who knows the extensions.
- **Demo:** Browser: none · IDE: the base client using `request.newContext()` with `baseURL` and `extraHTTPHeaders` · Run: an API test passing, with the calls visible in the trace.
- **Interview questions:** 1) How do you structure API calls in a framework? 2) What is `APIRequestContext`? 3) Should the client throw on a 4xx?
- **Sketchboard:** 1) A switchboard with one operator and many lines. 2) A box labeled client between tests and the server.
- **3D scene (Three.js):** A base client block wraps every outgoing packet in the same envelope labelled "address, sign-in and logging" before it travels to the server tower.
- **Docs:** https://playwright.dev/docs/api-testing · https://playwright.dev/docs/api/class-apirequestcontext
- **Real on screen:** A UML class diagram of the base API client with its real methods, drawn from the client file and shown beside it in the IDE, Orderly /api/docs at the health endpoint, https://playwright.dev/docs/api-testing at the part on creating a request context, and the API test's calls in the real trace.
- **Story beat:** Five engineers each set the bearer token their own way, so all API calls go through one switchboard.

#### 33.3 Resource clients typed from OpenAPI
- **Type:** demo · **Length:** 6 min
- **Goal:** Add one client per resource (customers, orders, products) whose request and response types come from Orderly's OpenAPI document.
- **Why:** Hand-written types drift from the API within weeks. Types from the spec turn a renamed field into a compile error, before any test runs.
- **Real example:** The customers client; then the spec changes a field and `tsc` goes red.
- **Analogy:** Cutting keys from the lock maker's template, not from a sketch.
- **Demo:** Browser: Orderly's Swagger UI page · IDE: the generated types file and the customers client using them · Run: the generation script, `tsc --noEmit`, then the API test.
- **Interview questions:** 1) How do you keep API tests in sync with the API? 2) What does typing responses give you? 3) What is contract drift?
- **Sketchboard:** 1) A template stamping out matching keys. 2) A blueprint with an arrow to three labeled boxes.
- **Docs:** https://playwright.dev/docs/api-testing · https://playwright.dev/docs/release-notes · `research/03-demo-app.md` section 7.1
- **VERIFY:** No OpenAPI type generator is named in the research files. Choose one, read its docs and record its version. Typed `request.get<T>()` is in the 1.63 release notes only: confirm on the API page.
- **Real on screen:** Orderly's real docs page at /api/docs and the document at /api/openapi.json, a UML class diagram of the customers client with its generated types, drawn from those files and shown beside them in the IDE, and the terminal running the generation script and `tsc --noEmit` red, then green.
- **Story beat:** A backend teammate renamed a field and the API tests broke a week later, so types now come from the spec.

#### 33.4 Component objects 1: table and form
- **Type:** demo · **Length:** 7 min
- **Goal:** Write a table component (find a row, read a cell, sort, page) and a form component (fill by label, submit, read errors) that any page can reuse.
- **Why:** Tables and forms repeat on every back-office page. Putting them in page objects copies the same code many times.
- **Real example:** Orderly's customers table and the create-customer form with inline validation errors.
- **Analogy:** A standard plug: design it once and it fits every socket in the house.
- **Demo:** Browser: sorting and filtering the customers table · IDE: the two component classes, locators built from a root locator with `getByRole` and `filter` · Run: a test using both, in UI Mode.
- **Interview questions:** 1) What is a component object? 2) How do you locate a row in a table reliably? 3) Why pass a root locator into a component?
- **Sketchboard:** 1) One plug and several sockets in different rooms. 2) A page drawn as a frame holding two reusable blocks.
- **Docs:** https://playwright.dev/docs/locators · https://playwright.dev/docs/pom
- **VERIFY:** Orderly does not exist yet. Take roles, labels and test IDs from the built app, not from this outline.
- **Real on screen:** Orderly /customers in Chrome with the DevTools Accessibility pane on a table row, UML class diagrams of the table and form components drawn from their files and shown beside them in the IDE, UI Mode running a test that uses both, and https://playwright.dev/docs/locators at the filtering part.
- **Story beat:** The customers table now appears on three pages, and the growing team writes its row-finding code once.

#### 33.5 Component objects 2: modal, toast and date picker
- **Type:** demo · **Length:** 6 min
- **Goal:** Add three components with tricky timing: a modal dialog, a toast that disappears, and a custom calendar.
- **Why:** These are where sleeps creep in. Solving the waiting once, inside the component, removes the reason to sleep anywhere else.
- **Real example:** Orderly's confirm modal, the save toast and the order form's date picker.
- **Analogy:** A trained specialist for the three awkward jobs, so nobody else improvises.
- **Demo:** Browser: opening the modal, the toast appearing and going, picking a date · IDE: the three components, each exposing locators and one action · Run: the tests repeated with `--repeat-each` to show they are stable.
- **Interview questions:** 1) How do you test an element that disappears quickly? 2) How do you automate a custom date picker? 3) Where should waiting logic live?
- **Sketchboard:** 1) Three small tools on a bench: a window, a note that fades, a calendar. 2) A specialist with a toolbox.
- **Docs:** https://playwright.dev/docs/actionability · https://playwright.dev/docs/test-assertions · https://playwright.dev/docs/clock
- **Real on screen:** Orderly's confirm modal, save toast and order-form date picker in Chrome with DevTools Elements on the dialog and the calendar grid, UML class diagrams of the three components drawn from their files beside the IDE, the terminal with `--repeat-each`, and https://playwright.dev/docs/clock.
- **Story beat:** Sleeps were creeping into the team's tests around modals and toasts, so one specialist component handles each.

#### 33.6 Page objects with constructor-assigned locators
- **Type:** demo · **Length:** 6 min
- **Goal:** Write page objects that compose components and assign every locator inside the constructor.
- **Why:** Since 1.65 Playwright follows `useDefineForClassFields`, so a field initializer that reads a constructor parameter property throws. Assigning in the constructor, as the docs example does, is safe on every target.
- **Real example:** Orderly's customers page object: a table component, a form component and two page-level locators.
- **Analogy:** You must be handed the keys before you can label them.
- **Demo:** Browser: the customers page · IDE: the broken field-initializer version, then the constructor version · Run: the real error from the first, green from the second.
- **Interview questions:** 1) Why did some page objects break after upgrading to 1.65? 2) What does `useDefineForClassFields` change? 3) What belongs in a page object and what does not?
- **Sketchboard:** 1) A person receiving a key ring, then tagging each key. 2) A page frame holding component blocks.
- **Docs:** https://playwright.dev/docs/pom · https://playwright.dev/docs/test-typescript · https://playwright.dev/docs/release-notes
- **Real on screen:** https://playwright.dev/docs/test-typescript at the class fields part, a UML class diagram of the customers page object composing two components, drawn from its file, the broken field-initializer version with the real error in the terminal, then the constructor version green.
- **Story beat:** After the 1.65 upgrade a teammate's page objects threw on load, and the team agrees one safe way to assign locators.

#### 33.7 Flows: tasks that cross pages
- **Type:** demo · **Length:** 5 min
- **Goal:** Write flows that get the app into a state across several pages, each wrapped in `test.step`, with no assertions about the thing under test.
- **Why:** Without flows, every test repeats "create a customer, then open a new order". A flow that asserts becomes a hidden test nobody sees in the report.
- **Real example:** "Place an order for a new customer" on Orderly, through the UI, and the same state reached through the API client.
- **Analogy:** A taxi takes you to the venue; it does not review the concert.
- **Demo:** Browser: the journey across customers and orders · IDE: the flow class calling two page objects, with `test.step` · Run: the report showing the flow as one named step.
- **Interview questions:** 1) What is the difference between a page object and a flow? 2) Why keep assertions out of flows? 3) When should setup go through the API and not the UI?
- **Sketchboard:** 1) A dotted route crossing three page boxes. 2) A taxi at a concert hall door.
- **Docs:** https://playwright.dev/docs/api/class-test · https://playwright.dev/docs/best-practices · mobilewright-course `docs/ARCHITECTURE.md` (Flows)
- **Real on screen:** A UML sequence diagram of placing an order for a new customer through flow, page objects and components, drawn from the flow file and shown beside it, the headed browser crossing Orderly /customers and /orders/new, the report showing the flow as one named step, and https://playwright.dev/docs/api/class-test at test.step.
- **Story beat:** Every new teammate retyped the same customer-then-order setup, so the journey becomes one flow everyone calls.

#### 33.8 Fixtures as the wiring: `mergeTests`
- **Type:** demo · **Length:** 6 min
- **Goal:** Expose pages, flows and API clients as fixtures in small modules and combine them with `mergeTests` into the one `test` every spec imports.
- **Why:** `new CustomersPage(page)` in every test is construction noise, and one giant fixtures file becomes a merge-conflict magnet. Small modules merged once avoid both.
- **Real example:** Orderly's page fixtures, API fixtures and flow fixtures merged; a test asks for three by name.
- **Analogy:** A fuse box: every circuit is wired in one place and rooms just use the socket.
- **Demo:** Browser: the test running · IDE: three fixture modules and the merge file that re-exports `test` and `expect` · Run: UI Mode showing only the requested fixtures being set up.
- **Interview questions:** 1) Why use fixtures and not `beforeEach`? 2) What does `mergeTests` do? 3) What does it mean that fixtures are created on demand?
- **Sketchboard:** 1) A fuse box with labeled circuits leading to rooms. 2) Three small boxes merging into one.
- **3D scene (Three.js):** Tool trays labelled "pages", "clients", "data" and "sign-in" slide in from the sides and lock into one wiring board that feeds a test block.
- **Docs:** https://playwright.dev/docs/test-fixtures · https://playwright.dev/docs/test-assertions
- **Real on screen:** A UML class diagram of the fixtures type and a Mermaid component diagram of three fixture modules merged into one test, drawn from the fixture files and shown beside them in the IDE, UI Mode setting up only requested fixtures, and https://playwright.dev/docs/test-fixtures at the combining fixtures part.
- **Story beat:** The team's one big fixtures file became a merge-conflict magnet, so it splits into small modules merged once.

#### 33.9 A workspace per worker and auth per role
- **Type:** demo · **Length:** 7 min
- **Goal:** Build a worker-scoped fixture that signs up one Orderly workspace per worker and resets it, plus fixtures that give a signed-in page for admin, manager and viewer.
- **Why:** One shared account makes parallel tests collide; logging in through the form in every test is slow. A workspace per worker isolates data, and `storageState` per role skips the login.
- **Real example:** Four workers, four Orderly workspaces, `POST /api/test/reset` between tests, and a viewer who cannot see the delete button.
- **Analogy:** Each cook gets a separate kitchen, wiped down between dishes.
- **Demo:** Browser: admin and viewer side by side · IDE: the worker fixture with `{ scope: 'worker' }` and `parallelIndex`, and the role fixtures writing state under `playwright/.auth` · Run: a parallel run, green, with no shared data.
- **Interview questions:** 1) How do you isolate test data in parallel runs? 2) Test-scoped or worker-scoped fixture: how do you choose? 3) How do you test several roles without logging in each time?
- **Sketchboard:** 1) Four kitchens, one cook each, a cloth on every counter. 2) Three key cards in different colors.
- **3D scene (Three.js):** Each worker lane gets its own walled garden labelled "workspace" and key cards labelled "admin", "manager" and "viewer", with no paths between the gardens.
- **Docs:** https://playwright.dev/docs/test-fixtures · https://playwright.dev/docs/auth · https://playwright.dev/docs/test-parallel
- **VERIFY:** Orderly's sign-up endpoint path and token response are not in the research file. Take them from the built app's OpenAPI document.
- **Real on screen:** A UML sequence diagram of the worker fixture signing up a workspace and the role fixtures writing storage state, drawn from the fixture files, admin and viewer windows side by side on Orderly /customers, the parallel run green in the terminal, and https://playwright.dev/docs/auth at the multiple signed in roles part.
- **Story beat:** Five people running the suite in parallel kept colliding on one account, so each worker gets its own Orderly workspace.

#### 33.10 Data builders
- **Type:** demo · **Length:** 5 min
- **Goal:** Write builders that return a valid customer or order with sensible defaults, let a test override one field, and can create it through the API.
- **Why:** Literal data in tests hides what matters and collides between tests. A builder shows only the field the test cares about and makes the rest unique.
- **Real example:** A customer builder for Orderly: default valid, one variant with an invalid email for the 422 test.
- **Analogy:** A sandwich shop: you get the standard one unless you say "no onions".
- **Demo:** Browser: the created customer in the table · IDE: the builder using Faker with a seed, and the override · Run: two runs with the same seed giving the same data.
- **Interview questions:** 1) How do you manage test data? 2) What is the builder pattern for test data? 3) Random or fixed data: what are the risks of each?
- **Sketchboard:** 1) A standard sandwich with one ingredient swapped. 2) A stamp producing similar but not identical cards.
- **Docs:** https://playwright.dev/docs/test-parallel · https://playwright.dev/docs/best-practices · `research/04-integrations.md` section 9 (Faker)
- **VERIFY:** Only the Faker version (`@faker-js/faker` 10.6.0) is verified. Read its docs for the seeding API before writing the builder.
- **Real on screen:** A UML class diagram of the customer builder with its real methods, drawn from the builder file and shown beside it, the created customer in Orderly /customers, two terminal runs with the same seed giving the same data, and https://playwright.dev/docs/test-parallel at the avoiding shared state part.
- **Story beat:** Two teammates' tests both created the same customer and collided, and data builders end that.

#### 33.11 Custom matchers: `expect.extend` and `mergeExpects`
- **Type:** demo · **Length:** 6 min
- **Goal:** Write a custom matcher for a domain check, type it, and combine matcher modules with `mergeExpects`.
- **Why:** Five lines of assertions repeated in thirty tests drift apart. A matcher gives one name, one failure message, and works with `.not`.
- **Real example:** A matcher for Orderly's validation-error response, and one for a table row showing an order status.
- **Analogy:** A go/no-go gauge on a factory line: one tool that answers "does it fit".
- **Demo:** Browser: the order row · IDE: the matcher returning `message` and `pass` and using `this.isNot`, and the merge file · Run: a failing run to read the message, then green.
- **Interview questions:** 1) How do you add a custom assertion in Playwright? 2) When is a custom matcher better than a helper function? 3) What must a matcher return?
- **Sketchboard:** 1) A gauge with a part that fits and a part that does not. 2) Two toolboxes poured into one.
- **Docs:** https://playwright.dev/docs/test-assertions · https://playwright.dev/docs/api/class-genericassertions
- **Real on screen:** https://playwright.dev/docs/test-assertions at the custom matchers part, the matcher and merge files in the IDE beside a Mermaid component diagram of the matcher modules drawn from them, the order row on Orderly /orders, and a real failing run showing the matcher's message, then green.
- **Story beat:** The team's tests checked validation errors five different ways, so one named matcher replaces them all.

#### 33.12 Logging and attachments
- **Type:** demo · **Length:** 5 min
- **Goal:** Attach useful evidence to a test (API request and response, a downloaded file, a data snapshot) with `testInfo.attach`, and group actions with `test.step`.
- **Why:** `console.log` output is lost in parallel runs. An attachment stays with its test in the report and the trace.
- **Real example:** The Orderly API client attaches the failing response body; the download test attaches the CSV.
- **Analogy:** Stapling the receipt to the expense form, not leaving it in a drawer.
- **Demo:** Browser: the HTML report's attachment section · IDE: an automatic fixture that attaches on failure using `testInfo.status` and `testInfo.expectedStatus` · Run: a failing test, then its attachments in the report.
- **Interview questions:** 1) How do you add your own evidence to a Playwright report? 2) Why not rely on `console.log`? 3) What should you never attach?
- **Sketchboard:** 1) A form with a receipt stapled to it. 2) A folder per test, each with its own papers.
- **Docs:** https://playwright.dev/docs/api/class-testinfo · https://playwright.dev/docs/test-fixtures · https://playwright.dev/docs/ci-intro
- **Real on screen:** https://playwright.dev/docs/api/class-testinfo at attach, the automatic fixture in the IDE beside a Mermaid diagram of where attachments flow, drawn from it, a real failing Orderly run, then the HTML report's attachment section with the API response body and the exported CSV, and the same attachments in the trace.
- **Story beat:** A teammate's console output vanished in a parallel run, so evidence is stapled to each test instead.

#### 33.13 A tags and annotations policy, and a reporter hook-up point
- **Type:** demo · **Length:** 6 min
- **Goal:** Define which tags exist and what each means, add issue annotations, and plug in a small custom reporter that reads them.
- **Why:** Tags invented ad hoc become useless within a quarter. A short written policy plus one reporter hook gives later integrations one place to connect.
- **Real example:** Orderly tests tagged `@smoke` or `@regression` with an `issue` annotation; a reporter that counts tests per tag at the end of the run.
- **Analogy:** Colored labels on moving boxes work only if everyone uses the same colors.
- **Demo:** Browser: the report filtered by tag · IDE: the policy file, a tagged test, and a reporter class with `onTestEnd` and `onEnd` · Run: `--grep @smoke`, then the reporter's summary line.
- **Interview questions:** 1) How do you organize smoke and regression tests? 2) What is the difference between a tag and an annotation? 3) How do you write a custom reporter?
- **Sketchboard:** 1) Boxes with two label colors and a legend. 2) A socket on the wall marked for future plugs.
- **Docs:** https://playwright.dev/docs/test-annotations · https://playwright.dev/docs/test-reporters · https://playwright.dev/docs/api/class-reporter
- **Real on screen:** https://playwright.dev/docs/test-annotations at the tags part, the policy file, a tagged test and the reporter class in the IDE, the terminal running `--grep @smoke` with the reporter's summary line, and the report filtered by tag. A Mermaid component diagram shows the reporter hook-up point, drawn from the config.
- **Story beat:** Each teammate invented tags, so the team writes one tag policy and leaves a socket for later integrations.

#### 33.14 Path aliases with tsconfig `paths`, and scripts
- **Type:** demo · **Length:** 5 min
- **Goal:** Replace long relative imports with aliases through `compilerOptions.paths`, and add package scripts for the common runs.
- **Why:** Imports with many "up one folder" steps break on every move. Playwright honors only a fixed list of tsconfig options, and `paths` is one of them, so no extra tool is needed.
- **Real example:** Orderly specs importing the framework through one alias; scripts for smoke, API, type-check and report.
- **Analogy:** Saved places on a map app: you type "home", not the full address.
- **Demo:** Browser: none · IDE: `tsconfig.json` with `paths`, a spec before and after, and the scripts block · Run: each script once, all green.
- **Interview questions:** 1) How do you avoid long relative imports in a Playwright project? 2) Which tsconfig options does Playwright respect? 3) Why keep run commands as scripts?
- **Sketchboard:** 1) A map pin labeled home next to a long winding address. 2) A row of labeled buttons.
- **Docs:** https://playwright.dev/docs/test-typescript · https://playwright.dev/docs/test-cli
- **Real on screen:** https://playwright.dev/docs/test-typescript at the path mapping part, tsconfig.json with paths in the IDE, a spec before and after the alias, the package scripts, and each script run once in the real terminal. The Mermaid layer diagram from 32.2 gains the single alias that tests import through.
- **Story beat:** Moving one folder broke a teammate's imports across the suite, so the framework gets one alias and named scripts.

#### 33.15 Interview corner: building the framework
- **Type:** interview · **Length:** 6 min
- **Goal:** Explain how each layer is built and why, with the Orderly code as the reference.
- **Why:** Senior interviews go one level below the diagram: "show me a fixture", "how is your data isolated". This rehearses those answers.
- **Real example:** One Orderly test traced down through fixtures, flow, page, component, client and builder.
- **Analogy:** A guided tour of a house you built: you know what is behind every wall.
- **Demo:** none
- **Interview questions:** 1) How do your fixtures give tests an isolated, signed-in state? 2) How do you keep API types in sync with the service? 3) Why are your locators assigned in the constructor?
- **Sketchboard:** 1) A cutaway house showing each floor labeled with a layer. 2) One test at the top with a line running down through every layer.
- **Docs:** https://playwright.dev/docs/test-fixtures · https://playwright.dev/docs/test-assertions · https://playwright.dev/docs/test-typescript
- **Real on screen:** One Orderly test traced in a UML sequence diagram down through fixtures, flow, page, component, client and builder, drawn from those files, with five to ten second IDE clips of each file and the green UI Mode run, one per card.
- **Story beat:** A senior candidate interviewing to join the team is asked to show a fixture, and the house tour begins.

### Section 34: Automating the Orderly suite  (9 lectures, about 56 min)
The learner uses the framework to automate Orderly feature by feature, starting each time from the feature and its scenarios, not from the code. Every lecture ends with a real green run, and by the end there is a tagged suite covering UI, API, hybrid, visual and accessibility checks.

#### 34.1 From feature to scenarios to tests: customers
- **Type:** demo · **Length:** 6 min
- **Goal:** Turn a feature into a short scenario list, pick what to automate at which level, and write the customers tests.
- **Why:** Starting from the page produces tests of whatever is clickable. Starting from behavior produces tests a product manager can read.
- **Real example:** Orderly customers: create, search, sort, edit, bulk delete, and the validation error.
- **Analogy:** Write the shopping list before entering the shop.
- **Demo:** Browser: exploring the customers page · IDE: the scenario list, then the spec using the table and form components · Run: the customers file, green, in the list reporter.
- **Interview questions:** 1) How do you decide what to automate? 2) How do you write test names? 3) What belongs in a UI test and what in an API test?
- **Sketchboard:** 1) A feature card splitting into scenario cards, some marked for automation. 2) A shopper with a list.
- **Docs:** https://playwright.dev/docs/best-practices · https://playwright.dev/docs/writing-tests
- **VERIFY:** Scenario details depend on the built Orderly app; confirm each against the real page before scripting.
- **Real on screen:** Orderly /customers in Chrome with DevTools Elements on the table, a Mermaid diagram of the customers feature splitting into scenarios by test level, drawn from the scenario list in the repo, the spec in the IDE, the list reporter run green, and https://playwright.dev/docs/best-practices at the user-visible behaviour part.
- **Story beat:** With the framework in place, the five-person team starts on features, beginning with customers from behaviour, not from buttons.

#### 34.2 Orders: forms, dates and a multi-page flow
- **Type:** demo · **Length:** 7 min
- **Goal:** Automate order creation and editing, including the date picker and the time-zone aware due label.
- **Why:** Orders are where data setup matters: creating the customer through the UI every time is slow and fragile, so setup goes through the API and only the order steps use the UI.
- **Real example:** Orderly: create an order for a customer made by the builder, pick a due date, check "due in 3 days" with a fixed clock.
- **Analogy:** A cooking show: the ingredients are already chopped, and you watch only the cooking.
- **Demo:** Browser: the order form and calendar · IDE: the spec using the order flow, the builder and `page.clock.setFixedTime()` · Run: the orders file, green, with steps in the report.
- **Interview questions:** 1) How do you keep UI tests fast when they need a lot of setup? 2) How do you test date-dependent text? 3) How do you handle time zones in tests?
- **Sketchboard:** 1) Prepared bowls beside a pan. 2) A calendar with a pin holding today in place.
- **Docs:** https://playwright.dev/docs/clock · https://playwright.dev/docs/emulation · https://playwright.dev/docs/input
- **Real on screen:** Orderly /orders/new with the calendar and the due label, a UML sequence diagram of builder setup through the API followed by the UI order steps, drawn from the spec and flow files, https://playwright.dev/docs/clock at the fixed time part, and the real orders run green with steps in the report.
- **Story beat:** Orders depend on customers and dates, so the team prepares the ingredients through the API and films only the cooking.

#### 34.3 Files: upload and download
- **Type:** demo · **Length:** 6 min
- **Goal:** Automate file upload (input and size-limit error) and downloads (CSV export and the invoice), and check the file content.
- **Why:** Checking only "a download happened" misses an empty or wrong file. Start waiting for the event before the click, or you miss it.
- **Real example:** Orderly: upload an attachment to an order, export customers as CSV and compare rows with the API.
- **Analogy:** At the post office you check what is inside the parcel, not only that one arrived.
- **Demo:** Browser: the upload zone and the export button · IDE: the spec with `setInputFiles` and `page.waitForEvent('download')`, then `download.saveAs()` · Run: the files spec, green, with the CSV attached to the report.
- **Interview questions:** 1) How do you test a file download? 2) Why create the wait before the click? 3) How do you upload a file without a real file on disk?
- **Sketchboard:** 1) A parcel being opened and checked against a list. 2) A net held out before a ball is thrown.
- **Docs:** https://playwright.dev/docs/downloads · https://playwright.dev/docs/input
- **Real on screen:** The upload zone on Orderly's customer Files tab and the Export CSV button on /customers, DevTools Network showing the CSV download, https://playwright.dev/docs/downloads, a UML sequence diagram of wait, click, save and compare with the API, drawn from the spec, and the green run with the CSV attached.
- **Story beat:** A manager complained an export came out empty, so the team checks what is inside each file, not only that it arrived.

#### 34.4 Dashboard: live data and slow data
- **Type:** demo · **Length:** 6 min
- **Goal:** Test the live order feed with a controlled WebSocket and the slow dashboard with retrying assertions, without sleeps.
- **Why:** Live and slow pages tempt people into fixed waits. A routed WebSocket makes the feed deterministic, and `expect.poll` waits exactly as long as needed.
- **Real example:** Orderly's live dashboard feed and the slow dashboard's 5-second report and polling status badge.
- **Analogy:** Rehearsing with a recording, not waiting for the live band to play the right song.
- **Demo:** Browser: the feed updating, the skeleton turning into data · IDE: the spec using `page.routeWebSocket` and `expect.poll` · Run: the dashboard spec, green, repeated to show stability.
- **Interview questions:** 1) How do you test real-time updates? 2) How do you wait for slow content without a sleep? 3) What is the difference between `expect.poll` and `toPass`?
- **Sketchboard:** 1) A tape player feeding a screen that shows one icon. 2) A person checking a kettle at intervals.
- **Docs:** https://playwright.dev/docs/mock · https://playwright.dev/docs/api/class-websocketroute · https://playwright.dev/docs/test-assertions
- **Real on screen:** Orderly /dashboard in Chrome with DevTools Network on the slow sales report and the feed's frames, https://playwright.dev/docs/api/class-websocketroute, the spec in the IDE with a UML sequence diagram of the routed feed drawn from it, and the repeated green run in the terminal.
- **Story beat:** The dashboard tests kept flaking on live data, so the team replaces the live band with a recording.

#### 34.5 Roles: admin, manager and viewer
- **Type:** demo · **Length:** 6 min
- **Goal:** Cover role-based behavior with the role fixtures, including one test with two roles in two contexts.
- **Why:** Copying each test three times triples maintenance. Run the journey once and check the differences per role, in the UI and at the API.
- **Real example:** Orderly: the viewer cannot delete a customer in the UI and gets a refusal from the API; an admin's change appears for a manager.
- **Analogy:** Three key cards for one building, each opening different doors.
- **Demo:** Browser: admin and viewer windows side by side · IDE: the roles spec using the role fixtures and two contexts · Run: the roles file, green, with both pages in the trace.
- **Interview questions:** 1) How do you test permissions? 2) How do you use two users in one test? 3) Why check a permission at the API as well as the UI?
- **Sketchboard:** 1) Three key cards and a corridor of doors, some open per card. 2) Two people at separate windows of the same counter.
- **Docs:** https://playwright.dev/docs/auth · https://playwright.dev/docs/browser-contexts
- **Real on screen:** Admin and viewer windows side by side on Orderly /customers, the viewer's 403 in DevTools Network, https://playwright.dev/docs/auth at the multiple roles in one test part, the roles spec with a UML sequence diagram of the two contexts drawn from it, and the trace with both pages.
- **Story beat:** A viewer could delete a customer on staging, so the team proves each role's doors in the UI and at the API.

#### 34.6 The API suite
- **Type:** demo · **Length:** 7 min
- **Goal:** Write the API tests for customers and orders: happy path, validation errors, conflicts, pagination, and schema checks.
- **Why:** API tests are quick and precise about what broke. Checking only the status code misses a wrong body, so we validate the shape too.
- **Real example:** Orderly's REST API: create, 422 on bad input, 409 on a stale update, paged listing; responses validated against a schema.
- **Analogy:** A vending machine tested from the back panel: every slot, coin and error light.
- **Demo:** Browser: none · IDE: the API spec using resource clients, builders, the custom matcher and a schema · Run: the API project alone, green, in seconds.
- **Interview questions:** 1) What do you assert in an API test besides the status code? 2) How do you test error responses? 3) How do you run API tests separately from UI tests?
- **Sketchboard:** 1) A vending machine opened from behind with labeled slots. 2) A stencil laid over a parcel to check its shape.
- **Docs:** https://playwright.dev/docs/api-testing · https://playwright.dev/docs/test-projects · `research/04-integrations.md` section 9 (Zod, ajv)
- **VERIFY:** 1.65 changed `params` handling and cookie matching in `APIRequestContext`. Confirm the examples on 1.66, and read the Zod 4 docs for schema syntax.
- **Real on screen:** Orderly /api/docs at the customers and orders endpoints, the API spec in the IDE beside a UML class diagram of the resource clients it uses, drawn from the client files, the API project run green in the real terminal, and https://playwright.dev/docs/api-testing.
- **Story beat:** Other Orderly teams now depend on the API, so the team's API suite checks bodies and errors, not only status codes.

#### 34.7 Hybrid tests: act in one place, check in the other
- **Type:** demo · **Length:** 6 min
- **Goal:** Write tests that set up through the API and check in the UI, and tests that act in the UI and check through the API.
- **Why:** A pure UI test proves the screen changed, not that the data was saved. A pure API test proves the data, not that a user can see it.
- **Real example:** Orderly: create an order through the API and find it in the table; delete a customer in the UI and confirm it in the audit log through the API.
- **Analogy:** Posting a letter and then phoning the recipient to confirm it arrived.
- **Demo:** Browser: the order appearing; the audit log page · IDE: the hybrid spec using API clients and page objects in one test · Run: the hybrid file, green, with API and UI steps together in the trace.
- **Interview questions:** 1) What is a hybrid UI and API test? 2) Why not do all setup through the UI? 3) How do you share sign-in between the browser and API calls?
- **Sketchboard:** 1) Two doors into the same room, a person going in one and looking out the other. 2) A letter and a phone.
- **Docs:** https://playwright.dev/docs/api-testing · https://playwright.dev/docs/auth
- **Real on screen:** An order created through the API appearing on Orderly /orders, the audit log page, the hybrid spec with a UML sequence diagram of its API and UI steps drawn from it, the trace showing both kinds of step, and https://playwright.dev/docs/api-testing at the part on reusing authentication state.
- **Story beat:** A screen showed a saved customer that the database never kept, so the team checks every journey from both doors.

#### 34.8 Visual and accessibility suites, and the smoke and regression split
- **Type:** demo · **Length:** 7 min
- **Goal:** Add a small visual suite and an accessibility suite as separate projects, then split everything into smoke and regression runs.
- **Why:** Visual and accessibility checks are slow and sensitive to the machine, so they should not block every commit. A smoke set that tells you "the app is broken for everyone" must stay short.
- **Real example:** Orderly's visual gallery page and the clean and broken accessibility pages; about ten smoke tests chosen from this section.
- **Analogy:** A daily walk-round of the car versus the full yearly inspection.
- **Demo:** Browser: the gallery with one planted visual bug · IDE: the two specs, the projects and tags in the config · Run: `--grep @smoke`, then the full regression run, both green, with the tag filter in the report.
- **Interview questions:** 1) What goes into a smoke suite? 2) Why run visual tests in one fixed environment? 3) How do you automate accessibility checks and what do they miss?
- **Sketchboard:** 1) A short checklist beside a long one. 2) Two overlapping pictures with one small difference circled.
- **Docs:** https://playwright.dev/docs/test-snapshots · https://playwright.dev/docs/accessibility-testing · https://playwright.dev/docs/aria-snapshots · https://playwright.dev/docs/test-annotations
- **VERIFY:** `@axe-core/playwright` usage is marked UNVERIFIED in `research/04-integrations.md`. Re-read the accessibility-testing page and the package docs. Visual baselines must come from the same environment as CI.
- **Real on screen:** Orderly's visual gallery with one planted bug and the clean and broken accessibility pages with the DevTools Accessibility pane, https://playwright.dev/docs/accessibility-testing, the projects and tags in playwright.config.ts beside a Mermaid diagram drawn from it, and the real smoke and full regression runs.
- **Story beat:** Releases slowed as the team's suite grew, so a short smoke run is split from the full regression.

#### 34.9 Interview corner: automating a real application
- **Type:** interview · **Length:** 5 min
- **Goal:** Explain how you go from a feature to a balanced set of tests, with Orderly as the worked example.
- **Why:** "How would you test this feature" is a live exercise in many interviews; a clear order of thinking matters more than the tool.
- **Real example:** The orders feature: scenarios, levels, data, roles, and what went into smoke.
- **Analogy:** Planning a trip: where to go first, then how, then what to pack.
- **Demo:** none
- **Interview questions:** 1) How would you test an order-creation feature end to end? 2) How do you split tests between UI and API? 3) How do you choose your smoke tests?
- **Sketchboard:** 1) A feature card fanning out into UI, API, hybrid, visual and accessibility piles. 2) A traveler with a map and a small bag.
- **Docs:** https://playwright.dev/docs/best-practices · https://playwright.dev/docs/api-testing
- **Real on screen:** Five to ten second clips from this section, one per card: the orders scenario list, the API suite run, the two role windows and the smoke run, beside the Mermaid feature-to-levels diagram from 34.1 and https://playwright.dev/docs/best-practices.
- **Story beat:** The team lead asks a candidate how to test order creation, and the Orderly suite is the worked answer.

### Section 35: Guardrails  (6 lectures, about 32 min)
The learner adds automatic checks that keep the framework's rules true when many people and agents contribute. By the end a pull request cannot merge with a type error, a floating promise, a locator in a test or a sleep, and the rules are written down in the repo.

#### 35.1 Type-check and lint: `tsc --noEmit` and ESLint
- **Type:** demo · **Length:** 6 min
- **Goal:** Add `tsc --noEmit`, `@typescript-eslint/no-floating-promises` and `eslint-plugin-playwright` to the project and fix what they find.
- **Why:** Playwright transforms TypeScript but does not type-check it, so a test with type errors still runs. A missing `await` is the most common silent bug in Playwright code, and a lint rule catches it.
- **Real example:** An Orderly test with a forgotten `await` on a click that passes by luck, then fails under lint.
- **Analogy:** A spell-checker: it does not write the letter, it stops the embarrassing mistakes.
- **Demo:** Browser: none · IDE: the ESLint flat config and the offending test with the squiggle · Run: `npx tsc -p tsconfig.json --noEmit` and the lint script, red then green.
- **Interview questions:** 1) Does Playwright check TypeScript types when it runs tests? 2) What happens if you forget an `await`? 3) Which lint rules do you use for Playwright?
- **Sketchboard:** 1) A page with two words underlined in red. 2) A ball thrown with nobody waiting to catch it.
- **Docs:** https://playwright.dev/docs/test-typescript · https://playwright.dev/docs/best-practices · `research/04-integrations.md` section 9 (ESLint)
- **VERIFY:** Only the plugin version (`eslint-plugin-playwright` 2.12.2, flat config) is verified. Read the plugin README for the current rule names and recommended config before naming any rule.
- **Real on screen:** https://playwright.dev/docs/test-typescript at the part saying Playwright does not type-check, the repo's eslint.config.mjs and the missing-await squiggle in VS Code, the real terminal running `npx tsc -p tsconfig.json --noEmit` and the lint script red then green, and a Mermaid diagram placing the checks beside the layers.
- **Story beat:** A teammate's forgotten await passed for a week on Orderly, and the team decides machines should catch it.

#### 35.2 Architecture rules as lint: no locators in tests, no sleeps, no bare `page` in flows
- **Type:** demo · **Length:** 6 min
- **Goal:** Enforce three framework rules automatically: no locator calls in spec files, no `waitForTimeout`, and no direct `page` use in flows.
- **Why:** A rule that lives only in a document is broken within a month. `page.waitForTimeout` sits in the Deprecated section of its API page, so banning it matches the docs.
- **Real example:** An Orderly pull request that adds `getByRole` in a spec and a sleep in a flow; the check names the file and the rule.
- **Analogy:** A height bar at a car park entrance: the rule enforces itself.
- **Demo:** Browser: none · IDE: the custom lint rules or check script, and the three violations · Run: the check failing with clear messages, then passing after the fix.
- **Interview questions:** 1) How do you enforce framework conventions in a large team? 2) Why keep locators out of test files? 3) What do you use where someone wants a hard wait?
- **Sketchboard:** 1) A height bar stopping a tall van. 2) The layer stack with three crossed-out shortcuts.
- **Docs:** https://playwright.dev/docs/api/class-page · https://playwright.dev/docs/best-practices · mobilewright-course `docs/BEST-PRACTICES.md`
- **VERIFY:** Decide per rule between an existing `eslint-plugin-playwright` rule, ESLint's restricted-syntax or import rules, and a small script. Read the ESLint and plugin docs; none of these rule names are in the research file.
- **Real on screen:** https://playwright.dev/docs/api/class-page at the deprecated waitForTimeout entry, the check script and the three violations in the IDE, the real terminal naming file and rule, then passing. A Mermaid component diagram marks the three banned arrows, drawn from the rules and the framework folders.
- **Story beat:** With five contributors, the layer rules broke within a month, so the team turns them into checks.

#### 35.3 Pre-commit and pull-request checks
- **Type:** demo · **Length:** 5 min
- **Goal:** Run the quick checks before a commit and the full gate on every pull request: type-check, lint, architecture rules, `--forbid-only`, and the smoke tests.
- **Why:** Checks that depend on memory get skipped on busy days. Quick ones locally give fast feedback, and the same ones on the pull request cannot be bypassed.
- **Real example:** An Orderly pull request with a leftover `test.only`: stopped by `forbidOnly` on CI.
- **Analogy:** Airport security: a quick check at the door, the full scan before the gate.
- **Demo:** Browser: the pull request page with the checks listed · IDE: the hook config, the workflow job and `forbidOnly: !!process.env.CI` · Run: a blocked commit, then a red and a green pull-request check.
- **Interview questions:** 1) What runs on your pull requests? 2) What does `forbidOnly` protect against? 3) What belongs in a pre-commit hook and what does not?
- **Sketchboard:** 1) Two checkpoints on a path, a small one and a large one. 2) A gate with a row of lights, one red.
- **Docs:** https://playwright.dev/docs/test-configuration · https://playwright.dev/docs/ci · `research/04-integrations.md` section 8
- **VERIFY:** No pre-commit tool is named in the research files. Choose one, read its docs and record its version. Required status checks on GitHub must be confirmed from GitHub's docs.
- **Real on screen:** The real pull request page on the course repo with its checks red from a leftover test.only and then green, the workflow job and hook config in the IDE, the blocked commit in the terminal, https://playwright.dev/docs/test-configuration at forbidOnly, and a UML deployment diagram of local hook and CI gate drawn from .github/workflows/ci.yml.
- **Story beat:** Someone merged a focused test on a busy Friday, so Orderly's pull requests get a gate nobody can skip.

#### 35.4 The code review checklist
- **Type:** concept · **Length:** 5 min
- **Goal:** Review a test pull request against a short checklist that covers what tools cannot check.
- **Why:** Lint cannot tell whether a test checks the right thing or whether its name describes behavior. A checklist makes reviews consistent, for human-written and agent-written tests alike.
- **Real example:** An Orderly pull request with a vague test name, a literal email address and an assertion inside a page object.
- **Analogy:** A pilot's checklist: experts use it because skipping one item is easy.
- **Demo:** none
- **Interview questions:** 1) What do you look for when reviewing a test? 2) Which problems can only a human reviewer catch? 3) How do you review tests written by an AI agent?
- **Sketchboard:** 1) A clipboard with ten boxes, eight ticked. 2) A pilot and co-pilot reading a card together.
- **Docs:** https://playwright.dev/docs/best-practices · mobilewright-course `docs/BEST-PRACTICES.md` (review checklist)
- **Real on screen:** A real Orderly pull request on GitHub with review comments on a vague test name, a literal email and an assertion in a page object, the checklist file in the IDE, and https://playwright.dev/docs/best-practices at its testing philosophy part.
- **Story beat:** The team now reviews each other's and the agents' tests daily, and one checklist keeps reviews consistent.

#### 35.5 Docs in the repo: ARCHITECTURE, BEST-PRACTICES, ADOPTING
- **Type:** demo · **Length:** 5 min
- **Goal:** Write three short documents that live beside the code: how the framework is built, the rules with a bad and a good example each, and how a new team adopts it.
- **Why:** A wiki goes stale because it is not in the pull request. Docs in the repo change in the same commit as the code, and agents read them too.
- **Real example:** The Orderly repo's three files, each example copied from a real file in the framework.
- **Analogy:** The manual kept in the glove box, not in a drawer at home.
- **Demo:** Browser: the rendered documents on the repo page · IDE: the three files and the "where does X go" table · Run: a docs check in CI confirming every referenced file exists.
- **Interview questions:** 1) How do you onboard a new engineer to your framework? 2) What documentation does a test framework need? 3) How do you keep docs from going stale?
- **Sketchboard:** 1) A glove box holding three thin booklets. 2) A new team member at a signpost with three arrows.
- **Docs:** mobilewright-course `docs/ARCHITECTURE.md` and `docs/BEST-PRACTICES.md` · `docs/CODE-ON-SCREEN-RULES.md`
- **Real on screen:** The three documents rendered on the course repo's GitHub page, the same files and the where-does-X-go table in the IDE, and the real CI docs check failing then passing. A Mermaid component diagram of the three documents pointing at the code they describe, drawn from the files they link.
- **Story beat:** The team's wiki went stale within a quarter, so its documents move into the repo beside the code.

#### 35.6 Interview corner: guardrails and quality gates
- **Type:** interview · **Length:** 5 min
- **Goal:** Explain how you keep quality high in a test codebase that many people and agents change.
- **Why:** Lead-level interviews ask how you scale standards beyond yourself. "We review carefully" is a weak answer; automatic gates plus a checklist is a strong one.
- **Real example:** The Orderly gates: type-check, lint, architecture rules, `forbidOnly`, smoke tests, review checklist, docs.
- **Analogy:** Guard rails on a mountain road: nobody drives worse because they are there.
- **Demo:** none
- **Interview questions:** 1) How do you enforce coding standards in a test framework? 2) Why is type-checking a separate step in Playwright projects? 3) What quality gates would you put on a test pull request?
- **Sketchboard:** 1) A mountain road with rails on the outer edge. 2) A row of gates in order, each with a plain label.
- **Docs:** https://playwright.dev/docs/best-practices · https://playwright.dev/docs/test-typescript
- **Real on screen:** Five to ten second clips of each gate, one per card: the tsc and lint runs, the architecture check failing, the pull request blocked by forbidOnly, the checklist and the rendered docs, beside a Mermaid diagram of the gates drawn from .github/workflows/ci.yml.
- **Story beat:** Asked how a five-person team keeps quality high, the engineer walks through Orderly's gates one by one.
