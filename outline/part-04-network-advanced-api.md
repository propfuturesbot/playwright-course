## Part 4: Network control and advanced browser features

### Section 21: Network: watch, mock, modify, record  (10 lectures, about 58 min)
The learner sees every request the page makes, waits on the right one, and replaces, changes or blocks traffic on purpose. By the end they can test Orderly's third-party widgets and live dashboard without depending on anything outside the test, and can say when a mock is the wrong tool.

#### 21.1 Watching the network: request and response events
- **Type:** demo · **Length:** 6 min
- **Goal:** Log and inspect the requests and responses a page makes during a test.
- **Why:** Many UI bugs are network bugs. Reading traffic inside the test is faster than guessing from the screen, and it is the base for every mock that follows.
- **Real example:** Orderly's broken page, which has one failed request, and the customers table, which calls the API on sort and filter.
- **Analogy:** It is like standing at the post room door and noting every letter that goes out and comes back.
- **Demo:** Browser: sort the customers table, then open the broken page · IDE: `page.on('request')`, `page.on('response')` and `page.on('requestfailed')` listeners that collect URL, method and status, plus `page.requests()` · Run: terminal output, then the Network tab of the trace.
- **Interview questions:** 1) How do you listen to network traffic in Playwright? 2) Which event tells you a request failed? 3) Where can you see the same traffic after a run without adding listeners?
- **Sketchboard:** 1) A post room clerk writing outgoing and incoming letters in a logbook. 2) Boxes "page", "listener", "server" with arrows for request and response.
- **3D scene (Three.js):** Packets stream between a browser block and a server tower along a glowing road, and a watchtower beside the road labels each passing packet "request" or "response".
- **Docs:** https://playwright.dev/docs/network · https://playwright.dev/docs/api/class-request · https://playwright.dev/docs/api/class-response
- **Real on screen:** Orderly /customers in Chrome with DevTools Network panel open while a column header is clicked, showing the GET to /api/customers with its status. Then /playground/broken with the 404 image and 500 API call red in Network. Then https://playwright.dev/docs/network, the part on network events, and the trace viewer Network tab from npx playwright show-trace.
- **Story beat:** Week one of the widget trouble: before blaming anyone, the new tester learns to see every request Orderly's pages really send.

#### 21.2 `waitForResponse` without races
- **Type:** demo · **Length:** 6 min
- **Goal:** Wait for one specific response, started before the action that triggers it.
- **Why:** A fixed sleep is slow and still flaky, and `page.waitForTimeout` sits in the Deprecated section of the Page API. `page.waitForResponse` waits for the real event, but only if you start waiting before you click.
- **Real example:** Orderly's slow dashboard: the 5-second report and the polling status badge.
- **Analogy:** You start watching the door before you ring the bell, not after.
- **Demo:** Browser: request the 5-second report · IDE: `page.waitForResponse` with a glob string, a regex and a predicate, set up before the click and awaited after it; then assert status and JSON · Run: one passing run, then the wrong order failing on purpose, in UI mode.
- **Interview questions:** 1) Why must `waitForResponse` start before the action? 2) What three kinds of matcher does it accept? 3) When is a web-first assertion on the page enough, so you do not need it at all?
- **Sketchboard:** 1) A person ringing a doorbell while already looking at the door. 2) Timeline with "start waiting", "click", "response arrives".
- **Docs:** https://playwright.dev/docs/network
- **Real on screen:** Orderly /dashboard in Chrome with DevTools Network panel showing the slow GET /api/reports/sales pending, then GET /api/reports/status repeating once a second. Then https://playwright.dev/docs/network, the part on waiting for responses. Then UI mode from npx playwright test --ui: the passing run and the wrong-order run failing on its timeline.
- **Story beat:** The sales dashboard loads slowly and the tests that slept through it kept failing, so the tester learns to wait for the real answer.

#### 21.3 Your first mock: `page.route`, `context.route` and `route.fulfill`
- **Type:** demo · **Length:** 6 min
- **Goal:** Answer a request from the test with `route.fulfill`, and choose between `page.route` and `context.route`.
- **Why:** A test that depends on someone else's server fails for reasons you cannot fix. The handler must be registered before `page.goto()`, or the first request slips past.
- **Real example:** Orderly's exchange-rate widget gets a fixed rate; the "Open invoice in new tab" flow shows why `context.route` is needed, since it covers the whole context including popups.
- **Analogy:** A stand-in actor answers the phone with the lines you wrote.
- **Demo:** Browser: the widget shows a changing rate, then the fixed one · IDE: `page.route` with `route.fulfill({ json })`, then `status` and `body`; move the rule to `context.route` for the new tab · Run: UI mode with the Network tab showing the fulfilled request.
- **Interview questions:** 1) What is the difference between `page.route` and `context.route`? 2) Why register a route before navigation? 3) What can `route.fulfill` set?
- **Sketchboard:** 1) A stand-in answering a phone while the real person is away. 2) Boxes: page, route handler, server, with the arrow stopping at the handler.
- **3D scene (Three.js):** A packet leaving the browser meets a checkpoint labelled "route", which sends back a ready-made reply box labelled "fake data" before the packet ever reaches the server.
- **Docs:** https://playwright.dev/docs/mock · https://playwright.dev/docs/network · https://playwright.dev/docs/api/class-route
- **Real on screen:** Orderly /dashboard with DevTools Network panel showing GET /api/widgets/rates returning a changing rate. Then https://playwright.dev/docs/mock, the part on mocking API requests, and the Route class page at https://playwright.dev/docs/api/class-route. Then UI mode with the Network tab showing the fulfilled rates request and the fixed value on the widget.
- **Story beat:** The exchange-rate widget changes every run, so the tester gives it fixed lines to say and Orderly's tests stop failing on someone else's numbers.

#### 21.4 `route.continue`, `route.abort` and `route.fallback`
- **Type:** demo · **Length:** 6 min
- **Goal:** Let a request through with changes, block it, or pass it to another handler.
- **Why:** Not every case needs a fake answer. Sometimes you only add a header, or drop requests that add noise.
- **Real example:** Block Orderly's analytics beacon and all images with `route.abort()`; add the `x-orderly-delay` header with `route.continue({ headers })` to make one API call slow.
- **Analogy:** A gatekeeper can wave a car through, put a sticker on it first, or turn it away.
- **Demo:** Browser: page with and without images, then a visible spinner on the delayed call · IDE: `route.abort()` by `route.request().resourceType() === 'image'`, `route.continue({ headers })`, and a second handler that uses `route.fallback()` · Run: trace Network tab showing aborted and modified requests.
- **Interview questions:** 1) When do you use `abort` and when `fulfill`? 2) What can `route.continue` change? 3) Why is a `cookie` header passed to `route.continue()` ignored?
- **Sketchboard:** 1) Gatekeeper with three signs: go, go with sticker, stop. 2) A request passing two gates in a row.
- **3D scene (Three.js):** At the checkpoint the road splits three ways: on to the server labelled "continue", into a wall labelled "abort", and to the next checkpoint labelled "fallback".
- **Docs:** https://playwright.dev/docs/network · https://playwright.dev/docs/api/class-route
- **VERIFY:** The research file lists `route.fallback` but does not describe handler order or its options. Read the Route API page before scripting that part.
- **Real on screen:** Orderly /dashboard with DevTools Network panel filtered to images, before and after blocking, and the Network panel showing the x-orderly-delay request header on one API call with the page's spinner visible. Then https://playwright.dev/docs/network, the part on modifying requests, and the trace viewer Network tab showing aborted and modified requests.
- **Story beat:** Images and stray calls add noise to the widget tests, so the tester learns to wave requests through, tag them or turn them away.

#### 21.5 Changing a real response with `route.fetch`
- **Type:** demo · **Length:** 5 min
- **Goal:** Fetch the real response, change one field and hand it to the page.
- **Why:** A full fake drifts away from the real API over time. Patching the real answer keeps its shape true and changes only what the test needs.
- **Real example:** Orderly's weather widget: keep the real payload, set one value that should trigger the widget's warning state.
- **Analogy:** You take the real letter, change one line, and deliver it.
- **Demo:** Browser: the widget in its normal state, then the forced state · IDE: `const response = await route.fetch()`, read `response.json()`, edit, `route.fulfill({ response, json })`; then the `body` plus `headers` variant · Run: UI mode, comparing the original and delivered body.
- **Interview questions:** 1) How do you modify a response instead of replacing it? 2) Why pass `response` into `route.fulfill`? 3) What is the risk of fully hand-written mock data?
- **Sketchboard:** 1) A clerk editing one line of a real letter before delivery. 2) Arrows: page to handler, handler to server and back, handler to page.
- **3D scene (Three.js):** A real reply packet comes back from the server, stops at the checkpoint, has one compartment swapped for a new one labelled "changed", and travels on to the browser.
- **Docs:** https://playwright.dev/docs/mock · https://playwright.dev/docs/network
- **Real on screen:** Orderly /dashboard with DevTools Network panel, the GET /api/widgets/weather response body in the Preview pane. Then https://playwright.dev/docs/mock, the part on modifying responses. Then UI mode showing the delivered body next to the original and the weather widget in its forced state.
- **Story beat:** The weather widget's warning state never appears on a sunny day, so the tester changes one field of the real answer to see it.

#### 21.6 Why did my route not fire? Globs, hidden headers and service workers
- **Type:** demo · **Length:** 7 min
- **Goal:** Find out why a route handler did not run and fix it.
- **Why:** Glob rules differ from what people expect, the network stack owns some headers, and a service worker can answer before your handler sees anything.
- **Real example:** Orderly's service worker page with its offline cache, where a `page.route` mock seems to do nothing.
- **Analogy:** Your mail filter cannot catch a letter that a neighbour already took from the box.
- **Demo:** Browser: the service worker page ignoring the mock · IDE: fix a glob (`*` stops at `/`, `**` matches anything, `?` is only a literal question mark, the glob must match the whole URL), switch to a RegExp, then set `serviceWorkers: 'block'`; note `Cookie` and `Host` are not reliable in `request.headers()` and redirects call the handler once · Run: failing then passing run in UI mode.
- **Interview questions:** 1) What does `?` mean in a Playwright URL glob? 2) Why can a service worker hide requests from `page.route()`? 3) Which request headers can a route handler not override?
- **Sketchboard:** 1) A neighbour taking a letter before it reaches the filter. 2) Three glob shapes drawn as nets with different hole sizes.
- **3D scene (Three.js):** A packet slips past the checkpoint on a side road labelled "service worker" while a sign that does not match swings by. Then the road is closed and the packet is caught.
- **Docs:** https://playwright.dev/docs/network · https://playwright.dev/docs/service-workers
- **Real on screen:** Orderly's planned service worker page in Chrome, DevTools Application panel on Service Workers showing the worker activated, then the Network panel marking responses served from the service worker. Then https://playwright.dev/docs/service-workers and https://playwright.dev/docs/network, its part on glob patterns. Then the failing and passing runs in UI mode.
- **Story beat:** A mock that worked everywhere does nothing on the offline page, and the tester traces it to the service worker answering first.

#### 21.7 HAR: record real traffic and replay it
- **Type:** demo · **Length:** 6 min
- **Goal:** Record API traffic to a HAR file and replay it in later runs.
- **Why:** Writing large mocks by hand is slow. A recording gives real data once, then runs offline. The docs recommend recording with the `update` option over the CLI.
- **Real example:** Orderly's third-party widgets: record exchange-rate and weather calls once, replay them on every run.
- **Analogy:** It is a tape recorder: record the conversation once, play it back whenever you rehearse.
- **Demo:** Browser: widgets loading live, then from the recording · IDE: `page.routeFromHAR` with `url` and `update: true`, then `update: false`; edit a payload file; show `tracing.startHar()` and `tracing.stopHar()` as the newer recording API · Run: a replay run, then an unmatched request being aborted.
- **Interview questions:** 1) How does replay decide which HAR entry answers a request? 2) What happens to a request with no match? 3) Why commit the HAR files?
- **Sketchboard:** 1) A tape recorder between a person and a telephone. 2) Two lanes: "record run" to the server, "replay run" to the tape.
- **3D scene (Three.js):** A recorder block captures a stream of real packets into a cassette labelled "recording", then plays them back to the browser while the server tower stays dark.
- **Docs:** https://playwright.dev/docs/mock · https://playwright.dev/docs/api/class-tracing · https://playwright.dev/docs/release-notes
- **VERIFY:** The record sample on the mock page did not convert in the research file, and the options of `tracing.startHar()` are not inventoried. Read both before scripting.
- **Real on screen:** Orderly /dashboard with DevTools Network panel showing the live rates and weather calls. Then https://playwright.dev/docs/mock, the part on mocking with HAR files and its replay matching rules. Then the recorded HAR file open in the IDE, and the replay run in the terminal with the widgets filled while the network panel shows no live widget calls.
- **Story beat:** The widget vendors' answers keep changing, so the tester records them once and the suite rehearses against the tape, even offline.

#### 21.8 WebSocket mocking with `routeWebSocket`
- **Type:** demo · **Length:** 6 min
- **Goal:** Mock or modify WebSocket messages with `page.routeWebSocket`.
- **Why:** Live feeds are random by nature. To assert on them you must control what arrives and when.
- **Real example:** Orderly's live dashboard: the WebSocket order feed receives three orders that the test sends.
- **Analogy:** You replace the live radio broadcast with your own recording, so you know every word that will play.
- **Demo:** Browser: the order feed filling with test orders · IDE: `page.routeWebSocket` with `ws.onMessage` and `ws.send`; then `ws.connectToServer()` and change one message on the way through; `page.on('websocket')` with `framereceived` for watching only · Run: UI mode, feed rows asserted with web-first assertions.
- **Interview questions:** 1) How do you mock a WebSocket in Playwright? 2) What does `connectToServer` change? 3) How do you only observe frames without mocking?
- **Sketchboard:** 1) A radio with a cassette plugged in place of the antenna. 2) A page, a stand-in box in the middle and a server, with arrows both ways.
- **3D scene (Three.js):** An open pipe labelled "live connection" joins browser and server, with message bubbles flowing both ways, then a stand-in block labelled "mock server" takes the tower's place.
- **Docs:** https://playwright.dev/docs/mock · https://playwright.dev/docs/api/class-websocketroute · https://playwright.dev/docs/network
- **Real on screen:** Orderly's planned live dashboard in Chrome with DevTools Network panel filtered to WS, the order feed connection selected and its Messages tab listing frames. Then https://playwright.dev/docs/api/class-websocketroute and https://playwright.dev/docs/mock, its part on WebSockets. Then UI mode with the feed rows asserted.
- **Story beat:** The live order feed never shows the same orders twice, so the tester feeds it three known orders and finally can assert on it.

#### 21.9 When to mock and when not to
- **Type:** concept · **Length:** 5 min
- **Goal:** Decide for a given check whether to mock, patch, record or use the real server.
- **Why:** Mock everything and the test proves nothing about the real system. Mock nothing and it fails when a third party is down. The Playwright best practices say to avoid testing third-party dependencies and mock them instead.
- **Real example:** On Orderly: mock the exchange-rate and weather widgets and the analytics beacon; keep Orderly's own API real, because that is the product under test.
- **Analogy:** In a fire drill you fake the fire, not the exits.
- **Demo:** none
- **Interview questions:** 1) What would you mock in an end-to-end test and what would you never mock? 2) What is the risk of mocking your own backend? 3) When is a HAR recording better than a hand-written mock?
- **Sketchboard:** 1) A fire drill with a cardboard flame and real exit doors. 2) A line from "all real" to "all fake" with widgets, own API and beacon placed on it.
- **Docs:** https://playwright.dev/docs/best-practices · https://playwright.dev/docs/mock
- **Real on screen:** Orderly /dashboard with DevTools Network panel listing its calls, the widget calls to /api/widgets/rates and /api/widgets/weather highlighted beside the own API calls to /api/reports. Then https://playwright.dev/docs/best-practices, the part on avoiding testing third-party dependencies, and https://playwright.dev/docs/mock.
- **Story beat:** After a week of mocks the team asks what is still real, and the tester draws the line: fake the vendors, never Orderly itself.

#### 21.10 Interview corner: network control
- **Type:** interview · **Length:** 5 min
- **Goal:** Answer the common interview questions on network interception in plain words.
- **Why:** Saying it out loud fixes the section in memory, and network mocking is asked in almost every Playwright interview.
- **Real example:** Each answer points back to an Orderly case from this section: widgets, live dashboard, service worker page.
- **Analogy:** It is a rehearsal before opening night.
- **Demo:** none
- **Interview questions:** 1) Explain `fulfill`, `continue`, `abort` and `fallback`. 2) `page.route` or `context.route`, and why? 3) How do you avoid a race when waiting for a response? 4) How does HAR replay match requests? 5) How do you mock a WebSocket? 6) Why might a route never fire?
- **Sketchboard:** 1) Question cards on a table, each with one icon: gate, tape, radio, door. 2) A map of the section as boxes joined by arrows.
- **Docs:** https://playwright.dev/docs/network · https://playwright.dev/docs/mock
- **Real on screen:** Short clips from the section answer each card: the DevTools Network panel on Orderly /dashboard, a fulfilled request in the UI mode Network tab, the WebSocket Messages tab on the live dashboard, and the Application panel showing the service worker. Then https://playwright.dev/docs/network and https://playwright.dev/docs/mock on screen.
- **Story beat:** The widget chapter closes with the tester explaining to a new colleague how Orderly's flaky third-party calls were tamed.

### Section 22: Time, browser APIs and page scripts  (6 lectures, about 34 min)
The learner controls what the page believes about time, location, permissions, connectivity and storage. By the end they can test Orderly's session expiry, countdown, warehouse finder and offline banner in seconds and with the same result every run.

#### 22.1 Fixing the date with `page.clock.setFixedTime`
- **Type:** demo · **Length:** 5 min
- **Goal:** Make the page see a chosen date and time.
- **Why:** A test that passes on Monday and fails on Sunday is a calendar bug in the test. `setFixedTime` is the approach the docs recommend: it fixes `Date.now()` and `new Date()` while timers keep running.
- **Real example:** Orderly's "due in 3 days" labels on tasks, which depend on today's date.
- **Analogy:** You stop the wall clock at one time, but people in the room keep moving.
- **Demo:** Browser: the due labels changing with the real date, then fixed · IDE: `page.clock.setFixedTime` before `page.goto()`, assert the label; mention that `timezoneId` affects only the browser and the runner uses the `TZ` variable · Run: the same test run twice with different fixed dates.
- **Interview questions:** 1) How do you test date-dependent UI in Playwright? 2) What does `setFixedTime` not freeze? 3) Does the fake clock change the server's time?
- **Sketchboard:** 1) A wall clock with hands held by a pin while people walk past. 2) Two boxes, "browser clock" faked and "server clock" untouched.
- **Docs:** https://playwright.dev/docs/clock · https://playwright.dev/docs/emulation
- **Real on screen:** Orderly /orders in Chrome showing the relative due labels, with DevTools Elements panel selecting one label and its title attribute holding the absolute date. Then https://playwright.dev/docs/clock, the part on fixed time, and https://playwright.dev/docs/emulation, its part on time zones. Then the same test run twice in the terminal with two fixed dates.
- **Story beat:** A due-date test that passed on Friday fails on Monday, and the tester stops the page's clock so every day looks the same.

#### 22.2 Time travel: `install`, `pauseAt`, `fastForward`, `runFor`
- **Type:** demo · **Length:** 7 min
- **Goal:** Control timers so a 30-minute wait takes no real time.
- **Why:** Nobody can wait for a real session timeout in a test. `page.clock.install` must be called before any other clock call, otherwise behaviour is undefined.
- **Real example:** Orderly's session expiry with the "you were signed out" dialog, and the countdown timer.
- **Analogy:** `fastForward` is closing the laptop lid and opening it later; `runFor` is watching the film at high speed, frame by frame.
- **Demo:** Browser: countdown ticking, then jumping · IDE: `page.clock.install({ time })`, `pauseAt`, `fastForward('30:00')` for the sign-out dialog, `runFor` to tick the countdown, `resume()`; note `setSystemTime` is for advanced cases only · Run: UI mode, test finishing in seconds.
- **Interview questions:** 1) What is the difference between `fastForward` and `runFor`? 2) Why must `install` come first? 3) Which page functions does the clock replace?
- **Sketchboard:** 1) A laptop lid closing at noon and opening at half past. 2) A film strip with every frame shown next to a strip with a jump.
- **3D scene (Three.js):** A clock hovers over a timeline. A hand drags time forward, freezes it at a marker labelled "paused", then fast-forwards while timers on the page flip over.
- **Docs:** https://playwright.dev/docs/clock · https://playwright.dev/docs/api/class-clock
- **Real on screen:** https://playwright.dev/docs/clock, the parts on install and on fast-forwarding and running timers, then the Clock class page at https://playwright.dev/docs/api/class-clock. Then UI mode on Orderly's planned session expiry dialog and countdown, the test finishing in seconds with its timeline showing each clock step.
- **Story beat:** Nobody at Orderly can wait half an hour for a session to expire, so the tester makes the page's time jump instead.

#### 22.3 Page scripts: `addInitScript`, mocking browser APIs, `exposeFunction`
- **Type:** demo · **Length:** 6 min
- **Goal:** Run code in the page before its own scripts, and call back from the page into the test.
- **Why:** Some browser APIs have no dedicated Playwright support. Changing them after load is too late, so the mock goes in before the page starts.
- **Real example:** Orderly's cookie banner and A/B variant page: make the page believe cookies are disabled, and record calls from the page in the test.
- **Analogy:** You set the stage before the actors walk on, and leave them a phone that rings in your office.
- **Demo:** Browser: banner page in its normal and its "cookies disabled" state · IDE: `page.addInitScript` in `test.beforeEach` with `Object.defineProperty` on a read-only property, a value passed as the argument, then `page.exposeFunction` collecting calls into an array, and `page.evaluate` with one argument · Run: UI mode with the log array asserted.
- **Interview questions:** 1) When does an init script run? 2) How do you pass a test variable into `page.evaluate`? 3) How can the page call a function that lives in the test?
- **Sketchboard:** 1) A stagehand placing props before the curtain rises. 2) A phone line from a "page" box to a "test" box.
- **Docs:** https://playwright.dev/docs/mock-browser-apis · https://playwright.dev/docs/evaluating
- **VERIFY:** The demo app checklist does not say how the cookie banner reacts to `navigator.cookieEnabled`. Confirm the Orderly behaviour, or use the docs' battery example.
- **Real on screen:** https://playwright.dev/docs/mock-browser-apis and its example of mocking a browser API before the page loads, then https://playwright.dev/docs/evaluating, the part on passing arguments. Then Chrome DevTools Console on an Orderly page reading the mocked value, and UI mode with the collected calls asserted.
- **Story beat:** Some browser features have no switch in Playwright, so the tester sets the stage before Orderly's scripts even start.

#### 22.4 Permissions, geolocation and offline
- **Type:** demo · **Length:** 6 min
- **Goal:** Set permissions and location, and take the browser offline.
- **Why:** A test cannot click the browser's own permission prompt. You grant or withhold the permission in the context, where it is repeatable.
- **Real example:** Orderly's "nearest warehouse" geolocation feature, the notification permission prompt and the offline banner.
- **Analogy:** You hand the guest a signed pass at the door, so nobody stops them inside.
- **Demo:** Browser: nearest warehouse changing with the location, then the offline banner · IDE: `geolocation` with `permissions: ['geolocation']` in `test.use`, `context.setGeolocation()` mid-test, `context.grantPermissions([...], { origin })`, `browserContext.clearPermissions()`, then `context.setOffline` · Run: UI mode across two locations.
- **Interview questions:** 1) How do you test a feature that needs the user's location? 2) Where can permissions be set? 3) What does offline emulation not cover?
- **Sketchboard:** 1) A visitor showing a signed pass to a guard. 2) A map pin being moved between two warehouses.
- **Docs:** https://playwright.dev/docs/emulation · https://playwright.dev/docs/api/class-browsercontext
- **Real on screen:** Chrome DevTools Sensors panel on an Orderly page to show what a location override is, then the Network conditions offline toggle. Then https://playwright.dev/docs/emulation, its parts on geolocation, permissions and offline. Then UI mode running Orderly's planned nearest warehouse page across two locations and the offline banner.
- **Story beat:** Customers order from different cities and flaky connections, so the tester moves the browser around the map and cuts its network on purpose.

#### 22.5 Clipboard and web storage: `page.localStorage`, `page.sessionStorage`
- **Type:** demo · **Length:** 5 min
- **Goal:** Test copy to clipboard, and read and write web storage directly.
- **Why:** Reaching storage through `page.evaluate` works but is noisy. Since 1.61 `page.localStorage` and `page.sessionStorage` give `setItem`, `getItem` and `items`. Since 1.62 the clipboard is isolated from the OS in headless mode.
- **Real example:** Orderly's copy to clipboard action, and the page with local and session storage preferences.
- **Analogy:** It is like opening the drawer yourself to check what was put in, with no messenger in between.
- **Demo:** Browser: copy action, then a stored preference changing the page · IDE: click copy and read the clipboard back; set a preference with `page.localStorage.setItem`, reload, assert; read `page.sessionStorage.items()` · Run: headless run in the terminal, then UI mode.
- **Interview questions:** 1) How do you set local storage before a test step? 2) Is session storage saved in storage state? 3) Why is clipboard testing safer in headless mode now?
- **Sketchboard:** 1) A person opening a labelled drawer and looking inside. 2) Two drawers, "local" and "session", one emptied when the tab closes.
- **Docs:** https://playwright.dev/docs/release-notes · https://playwright.dev/docs/api/class-webstorage · https://playwright.dev/docs/auth
- **VERIFY:** The research file has no clipboard permission names and no clipboard read recipe; `page.localStorage` details come from release notes and the member list only. Read the API pages first.
- **Real on screen:** Orderly in Chrome with DevTools Application panel open on Local storage and Session storage, keys changing as a preference is set. Then the WebStorage class page at https://playwright.dev/docs/api/class-webstorage and the 1.61 entry on https://playwright.dev/docs/release-notes. Then the headless run in the terminal and the same test in UI mode.
- **Story beat:** Staff preferences and copied emails live in the browser, not the database, so the tester learns to open those drawers directly.

#### 22.6 Interview corner: time, browser APIs and page scripts
- **Type:** interview · **Length:** 5 min
- **Goal:** Explain clock control, init scripts, permissions and storage in interview answers.
- **Why:** These topics separate people who used Playwright on real apps from people who only clicked buttons.
- **Real example:** Answers refer to Orderly's session expiry, countdown, warehouse finder and offline banner.
- **Analogy:** It is flash cards before the exam.
- **Demo:** none
- **Interview questions:** 1) `setFixedTime` or `install`, and when? 2) How do you test a 30-minute session timeout quickly? 3) How do you mock a browser API that Playwright has no option for? 4) What does `exposeFunction` do? 5) How do you emulate location and offline? 6) How do you read local storage in a test?
- **Sketchboard:** 1) Question cards with a clock, a stage, a pass and a drawer. 2) One page box surrounded by dials for time, place, permission and network.
- **Docs:** https://playwright.dev/docs/clock · https://playwright.dev/docs/mock-browser-apis · https://playwright.dev/docs/emulation
- **Real on screen:** Short clips answer each card: the UI mode timeline of the fast-forwarded session expiry, the DevTools Console showing a mocked browser API value, the Sensors panel with a location override, and the Application panel with Orderly's local storage. Then https://playwright.dev/docs/clock and https://playwright.dev/docs/emulation on screen.
- **Story beat:** The tester sums up how Orderly's time, location and offline behaviour became testable in seconds instead of hours.

### Section 23: Visual testing and aria snapshots  (8 lectures, about 48 min)
The learner compares pages by pixels and by accessibility tree, and keeps the baselines stable across machines. By the end they have visual and aria snapshot tests for Orderly's component gallery and know which checks should not be snapshots at all.

#### 23.1 How `toHaveScreenshot` works
- **Type:** demo · **Length:** 6 min
- **Goal:** Write a visual test and explain what happens on the first run and on later runs.
- **Why:** Assertions check what you thought of. A screenshot comparison catches layout breaks nobody wrote an assertion for.
- **Real example:** Orderly's visual-regression page: the stable component gallery.
- **Analogy:** It is a "spot the difference" puzzle between an old photo and a new one.
- **Demo:** Browser: the gallery page · IDE: `await expect(page).toHaveScreenshot()`, then a named one and a locator screenshot; move the mouse away with `page.mouse.move(-1, -1)` to avoid hover effects · Run: first run writes the reference and reports it, second run passes; open the `-snapshots` folder; then `?bug=1` fails with the diff in the HTML report.
- **Interview questions:** 1) What happens the first time `toHaveScreenshot` runs? 2) Where are golden files stored and how are they named? 3) How does Playwright know the page is stable before comparing?
- **Sketchboard:** 1) Two photos side by side with one difference circled. 2) Flow: take picture, compare with stored picture, pass or show the difference.
- **3D scene (Three.js):** Two translucent page plates labelled "baseline" and "now" slide on top of each other, the differing pixels glow red, and a counter tallies them.
- **Docs:** https://playwright.dev/docs/test-snapshots
- **Real on screen:** Orderly's planned visual gallery in Chrome. Then https://playwright.dev/docs/test-snapshots, the part on generating screenshots the first time. Then the terminal showing the first run writing the reference, the snapshots folder in the IDE, and the HTML report from npx playwright show-report with the diff view for the planted bug switch.
- **Story beat:** A redesign quietly broke a button and no assertion noticed, so the tester starts taking photos of Orderly's components.

#### 23.2 Baselines per platform: why CI and Docker must match
- **Type:** demo · **Length:** 6 min
- **Goal:** Generate baselines in the same environment that checks them.
- **Why:** Rendering varies by OS, version, settings, hardware and headless mode. A baseline made on a Mac will not match Linux CI, so the name carries browser and platform and the docs say to run where baselines were generated.
- **Real example:** Orderly's gallery, with baselines made locally on one OS and compared on Linux.
- **Analogy:** The same photo printed on two different printers never comes out identical.
- **Demo:** Browser: the gallery · IDE: read the auto name (name, browser or project, platform), show `snapshotPathTemplate`, and generate baselines inside the Playwright Docker image with the tag that matches the installed `@playwright/test` · Run: missing-baseline failure on the other platform, then a green run in the container.
- **Interview questions:** 1) Why do visual tests pass locally and fail in CI? 2) How do teams keep baselines consistent? 3) What is in a snapshot file name?
- **Sketchboard:** 1) Two printers producing slightly different copies of one picture. 2) One container box used by both "developer" and "CI".
- **3D scene (Three.js):** Three baseline plates labelled "Mac", "Windows" and "Linux" show slightly different fonts, then a container block labelled "same machine" turns out one matching plate for every run.
- **Docs:** https://playwright.dev/docs/test-snapshots · https://playwright.dev/docs/docker · https://playwright.dev/docs/best-practices
- **Real on screen:** https://playwright.dev/docs/test-snapshots, its warning that rendering varies by host, and https://playwright.dev/docs/docker, its part on image tags. Then the IDE snapshots folder showing names with browser and platform, the terminal failing on a missing baseline, and the green run inside the container.
- **Story beat:** The tester's Mac baselines fail on the team's Linux CI, and the fix is to take every photo in one shared container.

#### 23.3 Tuning the comparison: `maxDiffPixels`, `threshold`, `stylePath`, masking
- **Type:** demo · **Length:** 6 min
- **Goal:** Make a visual test strict where it matters and tolerant where it must be.
- **Why:** The tempting fix for a noisy visual test is to loosen everything. It is better to hide the moving part and keep the rest strict.
- **Real example:** Orderly's gallery with the canvas chart and SVG chart, and the `?bug=1..n` switches as planted regressions.
- **Analogy:** You put tape over the ticking clock in the photo so only real changes show.
- **Demo:** Browser: gallery with a small planted change · IDE: `threshold` (default `0.2`) and `maxDiffPixels` (unset by default) per call and in `expect: { toHaveScreenshot: {...} }`, a `stylePath` stylesheet that hides a dynamic region, then masking one element · Run: which settings still catch each `?bug` switch.
- **Interview questions:** 1) What is the difference between `threshold` and `maxDiffPixels`? 2) How do you handle dynamic content in a screenshot? 3) Why is raising the tolerance globally a bad habit?
- **Sketchboard:** 1) A photo with tape over a small clock. 2) A dial from "strict" to "lax" with a warning zone.
- **Docs:** https://playwright.dev/docs/test-snapshots
- **VERIFY:** The research file names masks only in the demo app table. Confirm the `mask` option and its companions on the API page before scripting.
- **Real on screen:** Orderly's planned visual gallery in Chrome with DevTools Elements panel selecting the canvas chart and the SVG chart nodes. Then https://playwright.dev/docs/test-snapshots, its part on comparison options. Then terminal runs showing which settings still catch each planted bug switch, and the HTML report's diff view.
- **Story beat:** The chart on the gallery moves every run, so the tester tapes over it and keeps the rest of Orderly's screenshots strict.

#### 23.4 WebP and the `--update-snapshots` modes
- **Type:** demo · **Length:** 6 min
- **Goal:** Update baselines on purpose with the right mode, and store them as WebP.
- **Why:** Many people think `-u` means "update everything". It means `changed`. Knowing the modes stops a careless run from approving a real bug.
- **Real example:** Orderly's gallery after an intended design change to one component.
- **Analogy:** You replace only the passport photos that no longer look like the person, not the whole drawer.
- **Demo:** Browser: the changed component · IDE: name a snapshot `.webp`, then set `expect: { toHaveScreenshot: { type: 'webp' } }` · Run: no flag (`default`: missing snapshot is written and the test fails), `--update-snapshots=missing` (written, test passes), bare `-u` (`changed`), `all`, `none`; then the same from UI mode.
- **Interview questions:** 1) What does bare `-u` update? 2) What happens when a snapshot is missing and no flag is given? 3) How do you review an updated baseline before merging?
- **Sketchboard:** 1) A drawer of passport photos with only two being replaced. 2) Five labelled switches, one per mode.
- **Docs:** https://playwright.dev/docs/test-snapshots · https://playwright.dev/docs/aria-snapshots · https://playwright.dev/docs/release-notes
- **VERIFY:** re-read docs for 1.66: the "Blink" expected/actual mode in the HTML report and Trace Viewer, if it is shown.
- **Real on screen:** https://playwright.dev/docs/test-snapshots, its part on updating screenshots. Then the terminal running each mode, starting with npx playwright test --update-snapshots=missing, the IDE snapshots folder showing which files changed, and the same update triggered from UI mode.
- **Story beat:** Design ships a new button on purpose, and the tester replaces exactly that photo, not the whole drawer of Orderly baselines.

#### 23.5 Aria snapshots: asserting the accessibility tree
- **Type:** demo · **Length:** 6 min
- **Goal:** Assert a page's structure with `toMatchAriaSnapshot` and a YAML template.
- **Why:** Pixels break on every font change. The accessibility tree says what the page means: headings, buttons, lists. A template is a constraint, not a full dump.
- **Real example:** Orderly's clean accessibility page and the customers form.
- **Analogy:** It checks the table of contents of a book, not the look of each page.
- **Demo:** Browser: the form · IDE: `expect(locator).toMatchAriaSnapshot` with `- role "name" [attribute=value]` nodes, a partial template that omits children, a regex name such as `/Customers \d+/`, a `/url` on a link; show it is case-sensitive and order-sensitive · Run: codegen "Assert snapshot" to generate one, then a failing diff in UI mode.
- **Interview questions:** 1) What is an aria snapshot? 2) How is it different from a screenshot test? 3) Does the template have to list every node?
- **Sketchboard:** 1) A book open at its table of contents. 2) A page drawn as a tree of labelled boxes.
- **3D scene (Three.js):** A page peels away to show its accessibility tree as glowing nodes, which flattens into an outline card labelled "expected tree", and the two are laid together for comparison.
- **Docs:** https://playwright.dev/docs/aria-snapshots
- **Real on screen:** Orderly /customers/new in Chrome with DevTools Accessibility pane showing roles and names for the form fields, then the full accessibility tree view. Then https://playwright.dev/docs/aria-snapshots, its part on the snapshot template syntax. Then the codegen window generating a snapshot, and a failing diff in UI mode.
- **Story beat:** Pixel photos break on every font change, so the tester checks the meaning of Orderly's customer form instead of its look.

#### 23.6 Aria snapshots: strict matching, files and updates
- **Type:** demo · **Length:** 7 min
- **Goal:** Control how strictly an aria snapshot matches, store it in a file and update it safely.
- **Why:** Default matching is `contain`, so extra items pass silently. For a menu or table header you may want an exact list.
- **Real example:** Orderly's sidebar navigation and the customers table header.
- **Analogy:** A guest list at the door can mean "these people must be here" or "only these people may be here".
- **Demo:** Browser: sidebar with one extra link added by a feature flag · IDE: `/children: equal` and `deep-equal`, the config default `expect: { toMatchAriaSnapshot: { children: 'equal' } }`, a file with `{ name: 'main.aria.yml' }` (one file for all browsers), an empty template that generates itself · Run: `--update-snapshots` with `--update-source-method` `patch`, `3way`, `overwrite`.
- **Interview questions:** 1) What do `contain`, `equal` and `deep-equal` mean? 2) Why is an aria snapshot file not stored per browser? 3) How are inline snapshots updated in source?
- **Sketchboard:** 1) Doorman with two guest lists, "at least" and "exactly". 2) One file shared by three browser icons.
- **Docs:** https://playwright.dev/docs/aria-snapshots · https://playwright.dev/docs/release-notes
- **VERIFY:** re-read docs for 1.66: aria snapshots now include `[required]` and `<option>` names use `label`. Also confirm the 1.65 unrendered-text change on the guide page.
- **Real on screen:** Orderly's main navigation in Chrome with DevTools Accessibility tree showing the nav landmark and its links. Then https://playwright.dev/docs/aria-snapshots, its parts on strict matching and snapshot files. Then the IDE showing the snapshot file, and the terminal update run with the source patched.
- **Story beat:** A feature flag adds a stray link to Orderly's navigation, and only an exact-list snapshot catches it.

#### 23.7 `toMatchSnapshot`, and when snapshot tests help or hurt
- **Type:** demo · **Length:** 5 min
- **Goal:** Snapshot text or binary data, and judge when any snapshot is the wrong tool.
- **Why:** Snapshots are cheap to write, so teams overuse them. The docs name the costs: over-reliance, poor granularity, and bad fit for highly dynamic content.
- **Real example:** The content of Orderly's CSV export stored with `toMatchSnapshot`, next to a snapshot of the live dashboard that keeps failing.
- **Analogy:** A photocopy proves nothing changed, but it cannot tell you whether the original was right.
- **Demo:** Browser: export the CSV; then the live dashboard · IDE: `expect(value).toMatchSnapshot('customers.txt')`, the committed `-snapshots` folder, then replace the dashboard snapshot with two explicit assertions · Run: a stable pass, then the flaky snapshot beside the stable assertions.
- **Interview questions:** 1) What is `toMatchSnapshot` for? 2) When would you choose an assertion over a snapshot? 3) What goes wrong when a team approves snapshot updates without reading them?
- **Sketchboard:** 1) A photocopier copying a page that has a mistake on it. 2) A scale with "fast to write" on one side and "easy to approve blindly" on the other.
- **Docs:** https://playwright.dev/docs/test-snapshots · https://playwright.dev/docs/aria-snapshots
- **Real on screen:** Orderly /customers with DevTools Network panel showing the GET /api/customers/export.csv download, then the CSV file opened in the IDE beside its committed snapshot. Then https://playwright.dev/docs/test-snapshots, its part on non-image snapshots. Then the terminal showing the stable pass and the flaky dashboard snapshot beside the stable assertions.
- **Story beat:** Someone snapshotted the live dashboard and it fails daily, so the tester decides where snapshots help Orderly and where they hurt.

#### 23.8 Interview corner: visual testing and aria snapshots
- **Type:** interview · **Length:** 6 min
- **Goal:** Answer visual and snapshot testing questions with the reasons behind each choice.
- **Why:** Interviewers ask about flaky visual tests because it shows whether you have run them in CI.
- **Real example:** Answers use Orderly's gallery, `?bug` switches and sidebar snapshot.
- **Analogy:** It is a quiz night on the section.
- **Demo:** none
- **Interview questions:** 1) How does `toHaveScreenshot` work on first and later runs? 2) Why do baselines differ between machines and what do you do about it? 3) `threshold` or `maxDiffPixels`? 4) What does `-u` update? 5) Screenshot or aria snapshot, and when? 6) What does `/children: equal` do? 7) When do snapshot tests hurt?
- **Sketchboard:** 1) Question cards with a camera, a tree and a photocopier. 2) Two columns, "pixels" and "structure", with what each one catches.
- **Docs:** https://playwright.dev/docs/test-snapshots · https://playwright.dev/docs/aria-snapshots
- **Real on screen:** Short clips answer each card: the HTML report diff view, the snapshots folder with platform names, the DevTools Accessibility tree on Orderly's navigation and the aria snapshot diff in UI mode. Then https://playwright.dev/docs/test-snapshots and https://playwright.dev/docs/aria-snapshots on screen.
- **Story beat:** The tester explains to a reviewer why Orderly keeps both pixel photos and structure checks, and when each one lies.

### Section 24: Accessibility testing  (4 lectures, about 22 min)
The learner adds automated accessibility scans to the suite and knows their limits. By the end Orderly's pages are scanned through one shared fixture, with known issues handled openly instead of hidden.

#### 24.1 What automated accessibility checks can and cannot find
- **Type:** concept · **Length:** 5 min
- **Goal:** Explain what an automated scan proves and what still needs a person.
- **Why:** A green scan is often read as "accessible". The Playwright docs say automated tests catch only some problems and must be combined with manual assessment and inclusive user testing.
- **Real example:** Orderly has one clean page and one page with known problems. A scan flags a missing name; it cannot tell whether the reading order makes sense.
- **Analogy:** A spell checker finds typos, but it cannot tell you whether the letter makes sense.
- **Demo:** none
- **Interview questions:** 1) What kinds of accessibility problems can automation find? 2) What can it not find? 3) Why is `page.accessibility` no longer an answer?
- **Sketchboard:** 1) A spell checker underlining one word in a letter that makes no sense overall. 2) Two circles: "machine can check" small, "needs a person" large, with an overlap.
- **Docs:** https://playwright.dev/docs/accessibility-testing · https://playwright.dev/docs/release-notes
- **Real on screen:** Orderly's planned clean accessibility page and the page with known problems in Chrome, DevTools Accessibility pane on an element with a missing name, then the same element on the clean page. Then https://playwright.dev/docs/accessibility-testing, its opening note on what automated tests can and cannot catch.
- **Story beat:** A customer using a screen reader cannot finish checkout, and the tester learns what a machine scan could have caught and what it never would.

#### 24.2 Your first scan with `@axe-core/playwright`
- **Type:** demo · **Length:** 6 min
- **Goal:** Scan a page with `AxeBuilder` and fail the test on violations.
- **Why:** Playwright has no built-in accessibility engine. `page.accessibility` was removed in 1.57 and the docs point to Axe, so the scan comes from the `@axe-core/playwright` package.
- **Real example:** Orderly's clean accessibility page passes; the page with known problems fails with a readable list.
- **Analogy:** It is a building inspector walking through with a checklist.
- **Demo:** Browser: both pages · IDE: `new AxeBuilder({ page }).analyze()`, `expect(results.violations).toEqual([])`, then `withTags([...])` for a WCAG-only scan; wait for the UI state first, because `analyze()` scans the page as it is at that moment · Run: failing output in the HTML report with rule ids and targets.
- **Interview questions:** 1) How do you run an accessibility scan in Playwright? 2) Why wait for the page state before `analyze()`? 3) How do you limit a scan to WCAG A and AA rules?
- **Sketchboard:** 1) An inspector with a clipboard in a doorway. 2) A page going into a scanner and a list coming out.
- **Docs:** https://playwright.dev/docs/accessibility-testing
- **Real on screen:** https://playwright.dev/docs/accessibility-testing, its part on scanning a page with Axe. Then Orderly's planned problems page with DevTools Elements panel selecting a flagged node, and the HTML report from npx playwright show-report listing the violation rule ids and targets.
- **Story beat:** The tester adds Orderly's first accessibility scan, and the page with known problems turns red for the right reasons.

#### 24.3 Scoping, known issues and an accessibility fixture
- **Type:** demo · **Length:** 6 min
- **Goal:** Scan part of a page, handle known issues honestly and share one Axe setup through a fixture.
- **Why:** Disabling the scan because of one old issue hides every new one. Snapshotting the whole violations array is called fragile in the docs. Narrow exclusions keep the check alive.
- **Real example:** Orderly's order form in an open HTML dialog, with one known issue on the planted-problems page.
- **Analogy:** You put a "known leak, plumber booked" tag on one pipe instead of turning off the alarm for the house.
- **Demo:** Browser: the open dialog · IDE: `include` for the dialog, `exclude` for one element, `disableRules` for one rule id, a fingerprint of rule id and targets with `toMatchSnapshot`, `testInfo.attach` for the full results, then a `makeAxeBuilder` fixture with shared tags · Run: report with the attachment; a new planted issue still fails.
- **Interview questions:** 1) How do you deal with a known accessibility issue you cannot fix today? 2) What is the difference between `exclude` and `disableRules`? 3) Why put the Axe configuration in a fixture?
- **Sketchboard:** 1) A house with one tagged pipe and the alarm still on. 2) One fixture box feeding many test boxes.
- **Docs:** https://playwright.dev/docs/accessibility-testing · https://playwright.dev/docs/test-fixtures
- **Real on screen:** Orderly's order form with the HTML dialog open, DevTools Elements panel selecting the dialog node and the Accessibility pane showing its role and label. Then https://playwright.dev/docs/accessibility-testing, its parts on scanning part of a page and handling known issues. Then the HTML report showing the attached results.
- **Story beat:** One old accessibility issue cannot be fixed this sprint, so the tester tags it openly instead of switching off Orderly's alarm.

#### 24.4 Interview corner: accessibility testing
- **Type:** interview · **Length:** 5 min
- **Goal:** Answer accessibility testing questions without overclaiming.
- **Why:** Good answers name the limits of automation as clearly as the tooling.
- **Real example:** Answers use Orderly's clean page, the planted-problems page and the dialog scan.
- **Analogy:** It is a short oral exam with a friendly examiner.
- **Demo:** none
- **Interview questions:** 1) How do you add accessibility checks to a Playwright suite? 2) What can an automated scan not tell you? 3) How do you scope a scan and exclude known issues? 4) Why not snapshot all violations? 5) What replaced `page.accessibility`? 6) How do role locators and aria snapshots support accessibility?
- **Sketchboard:** 1) Question cards with an inspector, a tag and a magnifying glass. 2) A ladder: role locators, aria snapshots, axe scan, manual review.
- **Docs:** https://playwright.dev/docs/accessibility-testing
- **Real on screen:** Short clips answer each card: the DevTools Accessibility tree on an Orderly page, the HTML report with Axe violations, the dialog scan's attached results, and https://playwright.dev/docs/accessibility-testing scrolled to its note on manual testing.
- **Story beat:** The tester tells the team honestly what Orderly's scans prove and what still needs a person with a screen reader.

### Section 25: Advanced browser features  (8 lectures, about 47 min)
The learner meets the features that appear in fewer projects but decide whether Playwright fits a product: service workers, extensions, passkeys, component tests, library scripts and recordings. By the end they can use each one from a working example and know which are awareness only.

#### 25.1 Service workers
- **Type:** demo · **Length:** 6 min
- **Goal:** Wait for a service worker, see its requests and route them.
- **Why:** A service worker sits between page and network. Either you block it for predictable tests, or you test it on purpose. Support is Chromium-based browsers only.
- **Real example:** Orderly's service worker page with an offline cache.
- **Analogy:** It is a receptionist who answers some calls from memory and forwards the rest.
- **Demo:** Browser: load the page, go offline, reload from cache · IDE: `context.waitForEvent('serviceworker')`, wait for activation, `browserContext.on('request')` showing a frame-owned and a worker-owned request, `response.fromServiceWorker()`, and a `context.route` that fulfils only when `route.request().serviceWorker()` is set · Run: Chromium project in UI mode.
- **Interview questions:** 1) How do service workers affect network mocking? 2) How do you tell a response came from a service worker? 3) When would you set `serviceWorkers: 'block'`?
- **Sketchboard:** 1) A receptionist answering one call from a notebook and forwarding another. 2) Page, service worker and network boxes with two request arrows.
- **Docs:** https://playwright.dev/docs/service-workers
- **Real on screen:** Orderly's planned service worker page in Chrome, DevTools Application panel on Service Workers, then the Offline checkbox and a reload served from cache, with the Network panel marking service worker responses. Then https://playwright.dev/docs/service-workers. Then the Chromium project run in UI mode.
- **Story beat:** Orderly's offline page must keep working when the shop's network drops, so the tester tests the service worker on purpose.

#### 25.2 Testing a Chrome extension
- **Type:** demo · **Length:** 6 min
- **Goal:** Load an extension and test its popup and service worker.
- **Why:** Extensions only work in Chromium with a persistent context. Chrome and Edge removed the side-load flags, so you use bundled Chromium, and `channel: 'chromium'` lets it run headless. Manifest v2 is gone since 1.55.
- **Real example:** A small sample extension kept in the course repo, opened next to Orderly.
- **Analogy:** You test the car with the roof box fitted, since that is how it will be driven.
- **Demo:** Browser: the extension popup · IDE: a fixtures file overriding `context` with `chromium.launchPersistentContext` and the two extension arguments, an `extensionId` fixture read from the service worker URL, then a test that opens the popup page · Run: headless run in the terminal, then headed.
- **Interview questions:** 1) What is needed to test a Chrome extension with Playwright? 2) Why a persistent context? 3) What happens when a manifest v3 service worker is suspended?
- **Sketchboard:** 1) A car with a roof box on a test track. 2) Browser box holding an "extension" box with popup and worker inside.
- **Docs:** https://playwright.dev/docs/chrome-extensions
- **VERIFY:** The sample extension is not in the demo app checklist; it must be added to the course repo plan.
- **Real on screen:** https://playwright.dev/docs/chrome-extensions, its parts on the persistent context and headless with the chromium channel. Then the headless run in the terminal and the headed run showing the extension popup page, once the sample extension is in the course repo.
- **Story beat:** The support team builds a small browser helper for Orderly staff, and the tester checks it can be tested like the shop.

#### 25.3 Passkeys and storage state extras
- **Type:** demo · **Length:** 7 min
- **Goal:** Sign in with a virtual passkey and save state beyond cookies and local storage.
- **Why:** A test cannot touch a fingerprint reader. `browserContext.credentials` provides virtual WebAuthn credentials, and storage state can carry them. IndexedDB is not saved unless you ask.
- **Real example:** A passkey sign-in on Orderly, plus saved state reused in a second test.
- **Analogy:** It is a key copied at the locksmith so the test can open the door without the owner's finger.
- **Demo:** Browser: passkey sign-in without a prompt · IDE: `browserContext.credentials` with `create()`, `install()` and `get()`, `storageState` with `indexedDB: true`, the `credentials` and `opfs` options, `browserContext.setStorageState()`, and the manual session storage recipe with `addInitScript` · Run: second test starting signed in.
- **Interview questions:** 1) How do you automate a passkey login? 2) What does storage state not save by default? 3) How do you keep session storage between tests?
- **Sketchboard:** 1) A locksmith handing over a copied key. 2) A suitcase labelled "state" with compartments: cookies, local storage, IndexedDB, passkeys.
- **Docs:** https://playwright.dev/docs/auth · https://playwright.dev/docs/api/class-credentials · https://playwright.dev/docs/release-notes
- **VERIFY:** Orderly's checklist has TOTP but no passkey sign-in; decide the target. `Credentials` method options, `signCount`, `opfs` and `setStorageState` are known from release notes and member lists only.
- **Real on screen:** https://playwright.dev/docs/auth, its part on storage state, and the Credentials class page at https://playwright.dev/docs/api/class-credentials. Then Chrome DevTools Application panel on Orderly showing Cookies, Local storage and IndexedDB, the parts a saved state can carry. Then the second test starting signed in, in UI mode.
- **Story beat:** Orderly staff ask for sign-in without passwords, and the tester finds a way to test it without anyone's finger.

#### 25.4 Component testing with the stories model
- **Type:** demo · **Length:** 7 min
- **Goal:** Test one component through a story and the built-in `mount` fixture.
- **Why:** Tutorials still show `mount(<Button />)`. That model is frozen: the `@playwright/experimental-ct-*` packages are no longer updated. Since 1.62 a component test is a normal test against a gallery page served by your own dev server.
- **Real example:** One Orderly component, such as the custom combobox, with a story per scenario.
- **Analogy:** It is testing one part on a workbench instead of driving the whole car.
- **Demo:** Browser: the gallery page rendering one story · IDE: a `*.story.tsx` file with named exports, a `components` project with `baseURL` at the gallery, `serviceWorkers: 'block'` and `reuseContext: true`, then `mount('...')`, `component.update(props)` and a `toHaveValue` check on recorded state · Run: `npx playwright test --project=components`.
- **Interview questions:** 1) How does Playwright component testing work today? 2) What is a story and what is the gallery? 3) Why does the story own callbacks and state?
- **Sketchboard:** 1) A single car part clamped on a workbench. 2) Story, gallery page and test boxes joined by arrows.
- **Docs:** https://playwright.dev/docs/test-components · https://playwright.dev/docs/release-notes
- **VERIFY:** Setup starts with `npx playwright init-skills` and a coding agent; record the real setup on the Orderly repo and confirm the gallery contract from the installed skill.
- **Real on screen:** https://playwright.dev/docs/test-components, its part on stories and the gallery. Then the gallery page in Chrome rendering one combobox story with DevTools Elements panel selecting the combobox node. Then npx playwright test --project=components in the terminal and its result in the HTML report.
- **Story beat:** The country combobox breaks in many small ways, so the tester tests it alone on a workbench instead of through the whole shop.

#### 25.5 Library mode: Playwright without the test runner
- **Type:** demo · **Length:** 5 min
- **Goal:** Write a plain script with the `playwright` package and say when that is the right choice.
- **Why:** Not every job is a test: a nightly screenshot or a data fix has no assertions. The trade is that you lose web-first assertions, fixtures, retries and automatic cleanup.
- **Real example:** A script that signs in to Orderly and saves a screenshot of the dashboard.
- **Analogy:** It is the bare engine without the car around it.
- **Demo:** Browser: headed run with `slowMo` · IDE: `chromium.launch()`, `browser.newContext()`, `context.newPage()`, `page.screenshot`, explicit `context.close()` and `browser.close()`; compare with the same steps as a test · Run: `node` in the terminal; note library operations default to a 30 second timeout while the runner has a 30 second test timeout.
- **Interview questions:** 1) What is the difference between `playwright` and `@playwright/test`? 2) What do you lose in library mode? 3) How do timeouts differ?
- **Sketchboard:** 1) An engine on a stand beside a complete car. 2) Two columns listing what each package brings, as icons.
- **Docs:** https://playwright.dev/docs/library
- **Real on screen:** https://playwright.dev/docs/library, its first script example and the part comparing the library with the test runner. Then the script run with node in the terminal, the headed slowed browser signing in to Orderly, and the saved dashboard screenshot opened from disk.
- **Story beat:** The manager wants a dashboard picture every morning, a job with no assertions, so the tester uses Playwright without the runner.

#### 25.6 Recordings: `video` options and `page.screencast`
- **Type:** demo · **Length:** 6 min
- **Goal:** Configure video recording and make an annotated recording with `page.screencast`.
- **Why:** For CI debugging the docs prefer traces. Video earns its place for demos and bug reports, and the guide page lags: `video` has the same seven modes as `trace`.
- **Real example:** A recorded walk through Orderly's order form with action labels on screen.
- **Analogy:** A trace is the flight recorder; a video is the holiday film you show to others.
- **Demo:** Browser: the order flow · IDE: `video` as an object with `mode`, `size` and `show: { actions, test }`, then `page.screencast.start({ path })`, `showChapter`, `showActions` and `stop()` · Run: play the file from `test-results`; show that the video exists only after the context closes.
- **Interview questions:** 1) Trace or video for a CI failure, and why? 2) Which video modes exist? 3) When is the video file available?
- **Sketchboard:** 1) A flight recorder box next to a film projector. 2) Timeline of a test with a "context closed, video saved" marker.
- **Docs:** https://playwright.dev/docs/videos · https://playwright.dev/docs/test-use-options · https://playwright.dev/docs/api/class-screencast
- **VERIFY:** re-read docs for 1.66: `screencast.start({ path: 'video.mp4' })` (Chromium only). Confirm `fps` and `style`, which replaces deprecated `fontSize`, on the API page.
- **Real on screen:** https://playwright.dev/docs/videos and https://playwright.dev/docs/test-use-options, its part on recording options. Then the test-results folder in the IDE and the recorded video of Orderly's order form played back with action labels shown.
- **Story beat:** Support wants a short film of the order flow to show customers, so the tester records one, while traces stay for debugging.

#### 25.7 Awareness: WebView2 and Selenium Grid
- **Type:** concept · **Length:** 5 min
- **Goal:** Say what Playwright can do with WebView2 apps and a Selenium Grid, and the limits.
- **Why:** These come up when a company has a Windows desktop app or an existing grid. You need to know they exist, not master them.
- **Real example:** No Orderly demo. A Windows app embedding web content is reached with `browserType.connectOverCDP()`; an existing Selenium 4 grid is used by setting `SELENIUM_REMOTE_URL`, for Chrome and Edge only.
- **Analogy:** It is knowing where the spare key is kept, even if you never need it.
- **Demo:** none
- **Interview questions:** 1) Can Playwright test a WebView2 application? 2) Can Playwright run on a Selenium Grid, and with which browsers? 3) Why is the Selenium Grid support a risk for a long-term plan?
- **Sketchboard:** 1) A spare key on a hook by the door. 2) Playwright box linked to a "desktop app window" and a "grid" box, both marked "special case".
- **Docs:** https://playwright.dev/docs/webview2 · https://playwright.dev/docs/selenium-grid
- **Real on screen:** https://playwright.dev/docs/webview2, its part on connecting over CDP, and https://playwright.dev/docs/selenium-grid, its notes on which browsers work and its limits. No Orderly capture, the docs pages themselves are the real segment.
- **Story beat:** A partner asks whether Orderly's tests could run on their old grid, and the tester knows the honest answer and its limits.

#### 25.8 Interview corner: advanced browser features
- **Type:** interview · **Length:** 5 min
- **Goal:** Give short, correct answers on the less common Playwright features.
- **Why:** Senior interviews probe the edges. One wrong claim, such as "extensions need headed mode", shows outdated knowledge.
- **Real example:** Answers use the Orderly service worker page, the sample extension and the component gallery.
- **Analogy:** It is checking the corners of the room after cleaning the middle.
- **Demo:** none
- **Interview questions:** 1) Which browsers support service worker testing? 2) What is needed to test an extension? 3) How do you automate a passkey login? 4) How does component testing work since 1.62? 5) When would you use library mode? 6) What can and cannot be done with a Selenium Grid?
- **Sketchboard:** 1) Question cards with a receptionist, a roof box, a key and a workbench. 2) A room plan with the corners highlighted.
- **Docs:** https://playwright.dev/docs/service-workers · https://playwright.dev/docs/chrome-extensions · https://playwright.dev/docs/test-components
- **Real on screen:** Short clips answer each card: the DevTools Application panel with Orderly's service worker, the extension popup run, the component gallery story, and the library script's terminal run. Then https://playwright.dev/docs/service-workers and https://playwright.dev/docs/test-components on screen.
- **Story beat:** The chapter of flaky widgets, offline pages and screenshots closes with the tester able to answer the edge questions about Orderly.

## Part 5: API testing

### Section 26: APIs and HTTP from zero  (5 lectures, about 28 min)
The learner who has never called an API learns what a request and a response are made of. By the end they can read Orderly's OpenAPI page and say what an API test proves that a UI test cannot.

#### 26.1 What an API is: REST and HTTP methods
- **Type:** concept · **Length:** 6 min
- **Goal:** Explain what a REST API is and what GET, POST, PUT, PATCH and DELETE mean.
- **Why:** Every click in the UI ends as an HTTP call. If you can read that call, you can test the rule behind the screen directly.
- **Real example:** Orderly's customers: listing them, creating one, changing one, removing one, each as a method on a resource.
- **Analogy:** The API is the waiter: you order from the menu and never walk into the kitchen.
- **Demo:** none
- **Interview questions:** 1) What is a REST API? 2) What is the difference between PUT and PATCH? 3) Which methods should be safe to repeat?
- **Sketchboard:** 1) A waiter carrying an order between a table and a kitchen door. 2) One "customers" box with five arrows labelled read, create, replace, change, remove.
- **3D scene (Three.js):** A client block sends packets labelled "get", "post", "put" and "delete" to a server tower, each a different colour, and each returns with a different kind of reply box.
- **Docs:** research/03-demo-app.md section 7.1 · https://playwright.dev/docs/api-testing
- **Real on screen:** Orderly /customers in Chrome with DevTools Network panel showing GET /api/customers, then a customer created and the POST appearing, its method and path selected. Then Orderly's API docs page at /api/docs listing the customers operations by method. Then https://playwright.dev/docs/api-testing, its opening part.
- **Story beat:** The mobile team will call the same backend as the website, so the tester learns what each of Orderly's API methods means.

#### 26.2 Status codes, headers and JSON
- **Type:** concept · **Length:** 6 min
- **Goal:** Read a response: status code family, key headers and a JSON body.
- **Why:** A test that only checks "it did not crash" misses most bugs. The status, headers and body each carry a promise the server made.
- **Real example:** Orderly answers: success on a list, a 409 on a conflict, a 422 on invalid data, and an ETag header on a single record.
- **Analogy:** The status code is the stamp on the envelope, headers are the label, and JSON is the letter inside.
- **Demo:** none
- **Interview questions:** 1) What do the 2xx, 3xx, 4xx and 5xx families mean? 2) What is the difference between 401 and 403? 3) What does the content type header tell the client?
- **Sketchboard:** 1) An envelope with a stamp, a label and a letter half pulled out. 2) Four buckets for the status families with a face on each.
- **3D scene (Three.js):** A reply packet opens like a parcel: a top label shows a status number, a side panel holds "headers", and inside sits a neat stack of data blocks labelled "body".
- **Docs:** research/03-demo-app.md section 7.1 · https://playwright.dev/docs/api/class-apiresponse
- **Real on screen:** Orderly /customers/new with DevTools Network panel, the POST with a duplicate email selected, Headers tab showing the status and Response tab showing the error JSON. Then GET /api/customers with a single id showing the ETag response header. Then the APIResponse class page at https://playwright.dev/docs/api/class-apiresponse.
- **Story beat:** The mobile developers ask what every error from Orderly's API means, so the tester reads status, headers and body like a letter.

#### 26.3 How APIs know who you are: auth schemes
- **Type:** concept · **Length:** 5 min
- **Goal:** Tell cookie sessions, bearer tokens and basic auth apart and say where each travels in a request.
- **Why:** Most failing first API tests are auth mistakes. Knowing the scheme tells you which Playwright setting to use later.
- **Real example:** Orderly uses a cookie session for the UI and a bearer token for the API; sign-up returns the token; roles are admin, manager and viewer.
- **Analogy:** A cookie is a wristband you get at the door; a token is a ticket you show at every gate.
- **Demo:** none
- **Interview questions:** 1) How does cookie auth differ from token auth? 2) Where is a bearer token sent? 3) Why should tokens never be committed to the repository?
- **Sketchboard:** 1) A wristband on one arm and a ticket in the other hand. 2) A request drawn as an envelope with the token on the label and the cookie tucked inside.
- **3D scene (Three.js):** A server tower has three doors labelled "key", "token" and "cookie". Packets with the matching badge pass through, and one without a badge bounces back stamped "denied".
- **Docs:** research/03-demo-app.md section 7.1 · https://playwright.dev/docs/auth
- **Real on screen:** Chrome DevTools Application panel on Orderly showing the HttpOnly orderly_session cookie, then the Network panel showing that cookie sent on an API call. Then Orderly's /api/docs page showing its bearer token security scheme. Then https://playwright.dev/docs/auth, its part on authentication with the API.
- **Story beat:** The mobile app cannot hold a browser cookie, so the tester learns why Orderly's API also accepts a bearer token.

#### 26.4 Reading Orderly's OpenAPI page, and what an API test proves
- **Type:** demo · **Length:** 6 min
- **Goal:** Find an endpoint in the OpenAPI document, read its contract and send it once.
- **Why:** The OpenAPI document is the contract. An API test proves rules the UI hides: exact status codes, validation, permissions, and behaviour the screen never lets you trigger. It is also faster.
- **Real example:** Orderly's Swagger UI and the document at `/api/openapi.json`: the customers endpoint, its parameters, bodies and error responses.
- **Analogy:** It is the restaurant menu with every dish, its ingredients and what the kitchen says when it runs out.
- **Demo:** Browser: Swagger UI, open one endpoint, try it · IDE: the same call as a first small test with the `request` fixture, shown as a preview of the next section · Run: terminal, the test finishing in milliseconds with no browser window.
- **Interview questions:** 1) What is an OpenAPI document used for in testing? 2) Name two things an API test can prove that a UI test cannot. 3) Why do API tests run faster?
- **Sketchboard:** 1) A menu with dishes and small notes beside each. 2) Two paths to the same kitchen: a long one through the dining room, a short one through the service door.
- **3D scene (Three.js):** A large map labelled "API description" hovers above the server tower, showing a road to each resource. A packet follows one road and a check mark appears beside it.
- **Docs:** research/03-demo-app.md section 7.1 · https://playwright.dev/docs/api-testing
- **Real on screen:** Orderly's API docs page at /api/docs, the customers list endpoint expanded with its parameters and error responses, then tried live with the real response. Then the raw document at /api/openapi.json in the browser. Then the first request test in the terminal, finishing with no browser window.
- **Story beat:** The mobile team hands over a list of endpoints they depend on, and the tester starts from Orderly's own API contract page.

#### 26.5 Interview corner: APIs and HTTP
- **Type:** interview · **Length:** 5 min
- **Goal:** Answer the basic HTTP and REST questions every tester is asked.
- **Why:** These questions open most API testing interviews, before any tool is mentioned.
- **Real example:** Answers use Orderly's customers resource, its token and its OpenAPI page.
- **Analogy:** It is learning the alphabet before the spelling test.
- **Demo:** none
- **Interview questions:** 1) What is REST? 2) PUT or PATCH? 3) 401 or 403? 4) What is an idempotent request? 5) Cookie or token auth? 6) What is OpenAPI? 7) What does an API test prove that a UI test cannot?
- **Sketchboard:** 1) Question cards with a waiter, an envelope and a wristband. 2) A request and a response drawn as two envelopes passing each other.
- **Docs:** https://playwright.dev/docs/api-testing · research/03-demo-app.md section 7.1
- **Real on screen:** Short clips answer each card: the DevTools Network panel on Orderly /customers with a request's headers and response, the Application panel with the session cookie, and Orderly's /api/docs page with one endpoint expanded. Then https://playwright.dev/docs/api-testing on screen.
- **Story beat:** Before the mobile launch, the tester can explain Orderly's API in plain words to anyone on the team.

### Section 27: APIRequestContext in depth  (9 lectures, about 52 min)
The learner uses Playwright's own HTTP client for every kind of request and assertion. By the end there is a separate API project in the config that starts no browser, and the same skills are tried against a real public API.

#### 27.1 The `request` fixture, `baseURL` and `extraHTTPHeaders`
- **Type:** demo · **Length:** 5 min
- **Goal:** Send a request with the built-in `request` fixture, with base address and headers set in config.
- **Why:** `APIRequestContext` sends HTTP from Node.js without a page. Putting `baseURL` and `extraHTTPHeaders` in config keeps addresses and tokens out of every test.
- **Real example:** `GET /api/health` on Orderly, then an authorised call with the bearer token from an environment variable.
- **Analogy:** You save the address and your signature once, then every letter is one line.
- **Demo:** Browser: the health endpoint in a tab, to compare · IDE: `use: { baseURL, extraHTTPHeaders }` in config, a test with `request.get`, then `test.use` to change a header for one file · Run: terminal run with no browser; open the trace of the API call.
- **Interview questions:** 1) What is `APIRequestContext`? 2) Where do you set a token so every request carries it? 3) Does the `request` fixture need a browser?
- **Sketchboard:** 1) A stack of envelopes with the address and signature already printed. 2) Test box calling a server box directly, with a greyed-out browser box to the side.
- **3D scene (Three.js):** A client block with an address sign and a badge labelled "shared headers" sends packets to the server tower, each packet carrying the badge automatically.
- **Docs:** https://playwright.dev/docs/api-testing · https://playwright.dev/docs/api/class-apirequestcontext
- **Real on screen:** GET /api/health on Orderly opened in a browser tab, its JSON visible. Then https://playwright.dev/docs/api-testing, its part on configuration for API tests, and the APIRequestContext class page at https://playwright.dev/docs/api/class-apirequestcontext. Then the terminal run with no browser, and the API call's trace opened with npx playwright show-trace.
- **Story beat:** The mobile team asks for a quick health check of Orderly's API, and the tester's first API test needs no browser at all.

#### 27.2 Every verb and body: `data`, `form`, `multipart`, `params`
- **Type:** demo · **Length:** 7 min
- **Goal:** Send GET, POST, PUT, PATCH and DELETE requests with the right body and query options.
- **Why:** Each option encodes the body differently. Passing JSON where the server expects a form is a common first mistake.
- **Real example:** Orderly customers: create with `data`, sign in with `form`, upload an avatar file with `multipart`, list with `params` for page and sort, then update and delete.
- **Analogy:** It is choosing the right packaging: a letter, a form or a parcel.
- **Demo:** Browser: the customers table showing the created row · IDE: `request.post` with `data`, `request.post` with `form`, a `multipart` upload, `request.get` with `params`, `request.put`, `request.patch`, `request.delete`, and a per-call `headers` option · Run: UI mode, reading each request body in the Network tab.
- **Interview questions:** 1) What is the difference between `data` and `form`? 2) How do you send query parameters? 3) What changed for `params` in 1.65?
- **Sketchboard:** 1) A letter, a paper form and a parcel on a post office counter. 2) One request envelope with slots for address, query, headers and body.
- **Docs:** https://playwright.dev/docs/api-testing · https://playwright.dev/docs/api/class-apirequestcontext · https://playwright.dev/docs/release-notes
- **VERIFY:** `multipart` is not in the research file, and `form` appears only on the auth page. Confirm both on the APIRequestContext page. The 1.65 change: string or `URLSearchParams` `params` are appended to an existing query.
- **Real on screen:** Orderly /customers with DevTools Network panel showing the list request's query string and a create request's JSON payload. Then the APIRequestContext class page at https://playwright.dev/docs/api/class-apirequestcontext, its methods list. Then UI mode with each request's body read in the Network tab.
- **Story beat:** The mobile app sends forms, JSON and files to Orderly, so the tester practises every kind of request it will send.

#### 27.3 Response assertions, `toBeOK` and typed `request.get<T>()`
- **Type:** demo · **Length:** 6 min
- **Goal:** Assert status, headers and body, with TypeScript types on the JSON.
- **Why:** `ok()` only says "2xx". Real checks need the exact status, fields and types. Since 1.63 a typed `request.get<T>()` types `json()`, so a wrong field name fails in the editor.
- **Real example:** Read one Orderly customer and check the exact status, the content type header and the fields.
- **Analogy:** You check the parcel label, weigh it, then open it and count the items.
- **Demo:** Browser: the same customer in the UI · IDE: `response.status()`, `response.headers()`, `await response.json()`, `expect(response).toBeOK()`, `toMatchObject`, `toContainEqual(expect.objectContaining({...}))`, then a typed call with a `Customer` type · Run: a failing assertion with a readable diff, then green.
- **Interview questions:** 1) What does `toBeOK` check? 2) Why is checking only `ok()` weak? 3) Does a TypeScript type prove the server sent that shape?
- **Sketchboard:** 1) A clerk checking a parcel's label, weight and contents. 2) Three boxes: status, headers, body, each with a tick.
- **Docs:** https://playwright.dev/docs/api-testing · https://playwright.dev/docs/api/class-apiresponseassertions · https://playwright.dev/docs/api/class-apiresponse
- **VERIFY:** Typed `request.get<T>()` is in the 1.63 release notes only. Confirm the exact typing and `toBeOK` failure output from a real run.
- **Real on screen:** The APIResponseAssertions class page at https://playwright.dev/docs/api/class-apiresponseassertions and the APIResponse page at https://playwright.dev/docs/api/class-apiresponse. Then Orderly's customer detail page in the browser for comparison, and the terminal showing a failing assertion with its diff, then green.
- **Story beat:** The mobile developers need exact fields, not just a success code, so the tester checks every part of Orderly's answer.

#### 27.4 Isolated or shared: two kinds of request context
- **Type:** demo · **Length:** 6 min
- **Goal:** Choose between a context that shares cookies with the browser and one with its own cookie jar.
- **Why:** `page.request` and `browserContext.request` send the browser's cookies and apply `Set-Cookie`. `request.newContext()` is isolated. Mixing them up produces "works in the UI, 401 in the API" puzzles.
- **Real example:** Signed in to Orderly in the browser: a call through `page.request` is authorised, the same call through a new isolated context is not.
- **Analogy:** One is borrowing your flatmate's keys; the other is arriving with empty pockets.
- **Demo:** Browser: signed-in Orderly · IDE: the same GET through `page.request`, then through `request.newContext({ baseURL })` created in the test, then `dispose()` · Run: two different statuses side by side in UI mode.
- **Interview questions:** 1) What is the difference between `page.request` and the `request` fixture? 2) When do you want an isolated context? 3) Why call `dispose()`?
- **Sketchboard:** 1) Two people at a door, one holding a flatmate's keys, one with empty pockets. 2) Browser context and API context drawn with a shared cookie jar, next to a separate jar.
- **3D scene (Three.js):** Two client blocks: one sits inside a browser's glass room and shares its cookie jar, the other stands in its own sealed box with an empty jar. Labels "shared" and "isolated".
- **Docs:** https://playwright.dev/docs/api-testing · https://playwright.dev/docs/api/class-apirequest
- **Real on screen:** Orderly signed in, Chrome DevTools Application panel showing the session cookie. Then https://playwright.dev/docs/api-testing, its part on sending API requests from UI tests, and the APIRequest class page at https://playwright.dev/docs/api/class-apirequest. Then UI mode showing the two different statuses side by side.
- **Story beat:** A test passed in the browser but got refused by the API, and the tester learns which request context carries Orderly's cookies.

#### 27.5 Cookies on a request context
- **Type:** demo · **Length:** 5 min
- **Goal:** Read, add and clear cookies on an `APIRequestContext`.
- **Why:** Before 1.64 you had to go through storage state. `apiRequestContext.addCookies()`, `cookies()` and `clearCookies()` make session tests direct.
- **Real example:** `POST /api/auth/login` on Orderly sets the session cookie; inspect it, clear it, and see the next call refused.
- **Analogy:** It is checking, stamping and tearing up the cloakroom ticket yourself.
- **Demo:** Browser: the session cookie in DevTools, to compare · IDE: log in with the request context, read `cookies()`, assert the cookie's flags, `clearCookies()`, repeat the call, then `addCookies()` to restore · Run: terminal run with three statuses.
- **Interview questions:** 1) How do you inspect a cookie set by an API login? 2) How do you simulate a lost session in an API test? 3) How does cookie matching work since 1.65?
- **Sketchboard:** 1) A hand holding a cloakroom ticket over a bin. 2) A cookie jar with arrows for look, add and empty.
- **Docs:** https://playwright.dev/docs/api/class-apirequestcontext · https://playwright.dev/docs/release-notes
- **VERIFY:** re-read docs for 1.66: cookies added with a `url` use the RFC 6265 default path without the final slash. Method signatures are from the member list only.
- **Real on screen:** Orderly /login signed in with Chrome DevTools Network panel showing POST /api/auth/login and its Set-Cookie header, then the Application panel showing the cookie's flags. Then the APIRequestContext page at https://playwright.dev/docs/api/class-apirequestcontext, its cookie methods, and the terminal run with three statuses.
- **Story beat:** The mobile team asks what happens when a session is lost, and the tester tears up Orderly's cookie on purpose to find out.

#### 27.6 Timing and connection details: `apiResponse.timing()`
- **Type:** demo · **Length:** 5 min
- **Goal:** Read how long a request took and where the time went.
- **Why:** A "slow endpoint" complaint needs a number. Wrapping calls in your own stopwatch measures your test code as well; `apiResponse.timing()` reports the request itself.
- **Real example:** An Orderly API call made slow with the `x-orderly-delay` header, compared with the normal call.
- **Analogy:** It is a parcel tracking page that shows each stage of the journey.
- **Demo:** Browser: the slow dashboard, as the user-facing side of a slow call · IDE: call the endpoint with and without `x-orderly-delay`, read `response.timing()`, attach it to the report, and show `serverAddr()` and `securityDetails()` · Run: HTML report with the attached timings.
- **Interview questions:** 1) How do you measure an API response time in Playwright? 2) Why is a functional test suite not a load test? 3) What would you assert about timing, if anything?
- **Sketchboard:** 1) A parcel tracking line with stages and times. 2) A stopwatch next to a request arrow split into segments.
- **3D scene (Three.js):** A packet's trip is drawn as a road in segments labelled "lookup", "connect", "secure", "wait" and "download", with a stopwatch above each segment showing its share of the time.
- **Docs:** https://playwright.dev/docs/api/class-apiresponse · https://playwright.dev/docs/release-notes
- **VERIFY:** The research file has no detail on the fields `timing()` returns, and does not contain `failOnStatusCode`, `maxRedirects` or a per-request `timeout`. Read the API pages; include those three options only if confirmed.
- **Real on screen:** Orderly /dashboard with DevTools Network panel, one API call slowed by the x-orderly-delay header and its Timing tab open. Then the APIResponse class page at https://playwright.dev/docs/api/class-apiresponse, its timing method. Then the HTML report from npx playwright show-report with the timings attached.
- **Story beat:** The mobile team reports a slow endpoint, and the tester brings a measured number from Orderly's API instead of a feeling.

#### 27.7 A separate API project with no browser
- **Type:** demo · **Length:** 6 min
- **Goal:** Add an API project to the config that runs alone and starts no browser.
- **Why:** API tests should give feedback in seconds and run early in CI. One config with a dedicated project is easier than a second tool and a second report.
- **Real example:** Orderly's framework gets an `api` project with its own `testDir`, `baseURL` and token header, next to the browser projects.
- **Analogy:** It is an express lane at the supermarket for small baskets.
- **Demo:** Browser: none opens, which is the point · IDE: a project with `name`, `testDir` or `testMatch`, and `use` with `baseURL` and `extraHTTPHeaders`; explain that fixtures are created lazily, so a test asking only for `request` does not ask for a page · Run: `npx playwright test --project=api`, then the HTML report listing both project kinds.
- **Interview questions:** 1) How do you organise UI and API tests in one Playwright repository? 2) Why does an API test not launch a browser? 3) How do you run only the API tests in CI?
- **Sketchboard:** 1) A supermarket with one express lane. 2) Config box with three project boxes, one without a browser icon.
- **3D scene (Three.js):** A run platform splits in two: browser blocks on one side, and a lean platform labelled "API only" with no browser, whose packets go straight to the server and finish first.
- **Docs:** https://playwright.dev/docs/test-projects · https://playwright.dev/docs/api-testing · https://playwright.dev/docs/library
- **VERIFY:** Confirm on a real run that the API project launches no browser process.
- **Real on screen:** https://playwright.dev/docs/test-projects, its part on configuring projects. Then npx playwright test --project=api in the terminal, and the HTML report from npx playwright show-report listing the api project next to the browser projects.
- **Story beat:** The mobile team wants API feedback in seconds, so the tester gives Orderly's API checks their own express lane.

#### 27.8 A real public API: GitHub REST
- **Type:** demo · **Length:** 6 min
- **Goal:** Run API tests against a production API you do not own, with a personal token.
- **Why:** Orderly is friendly on purpose. A real API has rate limits, real auth and no reset button. The Playwright docs use the GitHub API for the same reason.
- **Real example:** The GitHub REST API with the student's own account and token: create a resource in a test repository, read it back, clean up.
- **Analogy:** It is driving on a real road after the practice yard.
- **Demo:** Browser: the created item on github.com · IDE: `baseURL: 'https://api.github.com'`, `extraHTTPHeaders` with `Accept` and `Authorization` from `process.env.API_TOKEN`, `test.beforeAll` and `test.afterAll` with `request` for setup and cleanup, `toContainEqual(expect.objectContaining({...}))` · Run: terminal, then a run without the token failing clearly.
- **Interview questions:** 1) How do you keep an API token out of the code? 2) What is different about testing an API you do not own? 3) Why must such a test clean up after itself?
- **Sketchboard:** 1) A learner car leaving the practice yard for a real road. 2) Setup, test and cleanup boxes in a row around a "real service" cloud.
- **Docs:** https://playwright.dev/docs/api-testing · research/03-demo-app.md section 8
- **VERIFY:** GitHub endpoint paths and current rate limits are not in the research files. Take them from the docs page and GitHub's own documentation. State that the site may change.
- **Real on screen:** https://playwright.dev/docs/api-testing, its GitHub API example. Then the created item on github.com in the test repository, account details blurred, and the terminal showing the run with the token and the clear failure without it.
- **Story beat:** Before trusting the suite with the mobile launch, the tester tries it on a real public API that has no reset button.

#### 27.9 Interview corner: APIRequestContext
- **Type:** interview · **Length:** 6 min
- **Goal:** Answer Playwright API testing questions with exact option names.
- **Why:** Many candidates know Postman but not Playwright's request API. Exact answers stand out.
- **Real example:** Answers use Orderly's customers endpoints and the `api` project.
- **Analogy:** It is a toolbox check: name each tool and what it is for.
- **Demo:** none
- **Interview questions:** 1) What is the `request` fixture? 2) `data`, `form` or `multipart`? 3) How do you set a base address and headers for all API tests? 4) `page.request` or an isolated context? 5) How do you assert a response properly? 6) How do you read cookies and timing? 7) How do you run API tests with no browser?
- **Sketchboard:** 1) An open toolbox with each tool drawn in its slot. 2) Question cards with an envelope, a cookie jar and a stopwatch.
- **Docs:** https://playwright.dev/docs/api-testing · https://playwright.dev/docs/api/class-apirequestcontext
- **Real on screen:** Short clips answer each card: the Network panel request payloads on Orderly, the APIRequestContext page at https://playwright.dev/docs/api/class-apirequestcontext, the api project run in the terminal, and the Application panel cookie view. Then https://playwright.dev/docs/api-testing on screen.
- **Story beat:** The tester can now name every tool in Orderly's API kit when the mobile lead asks how the API is covered.

### Section 28: Serious API testing  (8 lectures, about 48 min)
The learner moves from "the endpoint answers" to tests that find real defects: auth, error paths, contracts, lists and data hygiene. By the end Orderly's API has a suite an experienced reviewer would accept.

#### 28.1 Token and cookie auth in API tests
- **Type:** demo · **Length:** 6 min
- **Goal:** Authenticate API tests with a bearer token and with a session cookie, per role.
- **Why:** Hard-coding one admin token hides every permission bug. A context per role, created in a fixture, makes "who is calling" explicit.
- **Real example:** Orderly roles admin, manager and viewer: the same request made by each role, with the viewer refused.
- **Analogy:** Three staff badges open different doors in the same building.
- **Demo:** Browser: the page that looks different per role · IDE: a fixture that builds one request context per role with `request.newContext({ extraHTTPHeaders })`, a cookie variant through `POST /api/auth/login` and `storageState`, and `httpCredentials` shown as the option for basic auth · Run: UI mode, one test title per role.
- **Interview questions:** 1) How do you test permissions at API level? 2) How do you get a token into a request context? 3) How can an API login be reused later?
- **Sketchboard:** 1) Three badges of different colours at three doors. 2) Three context boxes, each with its own key, pointing at one server.
- **Docs:** https://playwright.dev/docs/api-testing · https://playwright.dev/docs/auth
- **VERIFY:** The status code Orderly returns to a viewer for a forbidden action is not in the demo app checklist.
- **Real on screen:** Orderly signed in as admin, manager and viewer in three windows, DevTools Network panel showing the same request and the viewer's refusal. Then https://playwright.dev/docs/auth, its part on authentication per role, and UI mode with one test title per role.
- **Story beat:** The mobile app will have staff with different roles, so the tester proves the viewer cannot do what the admin can.

#### 28.2 Negative tests: 409 and 422
- **Type:** demo · **Length:** 6 min
- **Goal:** Write tests that expect the server to refuse, and check the error body.
- **Why:** Happy-path tests prove the feature exists. Negative tests prove the rules hold. The UI often blocks these inputs, so only the API can reach them.
- **Real example:** Orderly returns 422 for invalid customer data and 409 for a conflicting create.
- **Analogy:** You test a lock by trying the wrong keys, not only the right one.
- **Demo:** Browser: the form's client validation blocking the same input · IDE: a table of invalid payloads run through one parameterised test, each asserting the exact status and the error shape; then a duplicate create expecting 409 · Run: UI mode listing each case as its own test.
- **Interview questions:** 1) What is a negative test and why does it matter? 2) What is the difference between 409 and 422? 3) Why assert the error body and not only the status?
- **Sketchboard:** 1) A hand trying several wrong keys in a lock. 2) A gate with arrows bouncing off, each labelled with a plain reason.
- **Docs:** https://playwright.dev/docs/api-testing · research/03-demo-app.md section 7.1
- **VERIFY:** Which exact Orderly requests produce 409 and 422, and the error body shape, come from the app once built.
- **Real on screen:** Orderly /customers/new with the client validation blocking the input, then DevTools Network panel showing the server's refusal body for a duplicate email. Then Orderly's /api/docs page showing the customers create endpoint's error responses. Then UI mode listing each invalid case as its own test.
- **Story beat:** The mobile app skips the website's form checks, so the tester makes sure Orderly's API refuses bad data on its own.

#### 28.3 Concurrency rules: ETag, If-Match and the idempotency key
- **Type:** demo · **Length:** 6 min
- **Goal:** Test lost-update protection and safe retries.
- **Why:** Two users editing one record, or a client retrying after a timeout, cause the costly bugs: overwritten data and duplicate orders. They are hard to trigger from one browser.
- **Real example:** Orderly's ETag and `If-Match` on an update, and the idempotency key on a create.
- **Analogy:** The ETag is a "version 3" sticker on a document; the idempotency key is a receipt number that stops you paying twice.
- **Demo:** Browser: the order list showing one order, not two · IDE: read a record and its ETag, update once with `If-Match`, update again with the stale value and expect a refusal; send the same create twice with one key and assert a single record · Run: UI mode with headers visible per request.
- **Interview questions:** 1) What is optimistic concurrency? 2) What is an idempotency key for? 3) How would you test that a retry does not create a duplicate?
- **Sketchboard:** 1) Two people editing the same paper, one holding an old version sticker. 2) A cashier checking a receipt number before charging.
- **Docs:** research/03-demo-app.md section 7.1 · https://playwright.dev/docs/api/class-apirequestcontext
- **VERIFY:** Header names for the idempotency key and the status codes for a stale `If-Match` are not in the research file.
- **Real on screen:** Orderly customer detail with DevTools Network panel showing the ETag response header on the single-customer GET, then an update request with If-Match. Then Orderly's /api/docs page for the customer update endpoint. Then UI mode with headers shown per request.
- **Story beat:** Mobile clients retry on bad signal, so the tester checks Orderly never doubles an order or overwrites a colleague's edit.

#### 28.4 Schema validation with Zod or ajv
- **Type:** demo · **Length:** 7 min
- **Goal:** Check that a response matches the contract, field by field, in one assertion.
- **Why:** Asserting three fields leaves the rest unchecked, and a TypeScript type is erased at run time. A schema catches a renamed or missing field anywhere in the body.
- **Real example:** Orderly's customer response checked against the OpenAPI document at `/api/openapi.json` with `ajv`, and the same check as a hand-written `zod` schema.
- **Analogy:** It is a customs form: every box must be present and filled with the right kind of thing.
- **Demo:** Browser: the schema in Swagger UI · IDE: load the document, validate a response with `ajv`; then a `zod` schema with parse; wrap one in a custom matcher · Run: a planted contract break failing with the path of the wrong field.
- **Interview questions:** 1) What is schema or contract validation? 2) Why is a TypeScript type not enough at run time? 3) Schema from the OpenAPI document or written by hand, and what is the trade?
- **Sketchboard:** 1) A customs officer checking each box on a form. 2) A response shape laid over a template with one piece not fitting.
- **Docs:** research/04-integrations.md section 9 · research/03-demo-app.md section 7.1
- **VERIFY:** Versions are `zod` 4.6.7 and `ajv` 8.20.0; Zod 3 examples need changes. How `ajv` consumes an OpenAPI 3.1 document is not in the research file; prove it on the real document.
- **Real on screen:** Orderly's /api/docs page with the customer schema expanded, then the raw /api/openapi.json in the browser. Then the terminal showing a planted contract break failing with the path of the wrong field.
- **Story beat:** The mobile app crashes if one field is renamed, so the tester checks every Orderly response against the contract.

#### 28.5 Pagination, sorting and filtering
- **Type:** demo · **Length:** 6 min
- **Goal:** Test list endpoints properly: pages, order, filters and edges.
- **Why:** List bugs hide at the edges: last page, empty result, ties in sort order. A UI test rarely gets past page one.
- **Real example:** Orderly's customers list with server-side sort, filter and pagination.
- **Analogy:** It is checking a phone book: right order, no missing page, no name printed twice.
- **Demo:** Browser: the customers table paging · IDE: `request.get` with `params`, walk every page and assert no duplicates and the right total, assert sort order from the returned values, filter to zero results, ask for a page past the end · Run: UI mode with each case as a step.
- **Interview questions:** 1) How do you test pagination? 2) Which edge cases matter for a list endpoint? 3) Why does a fixed seed matter for sort tests?
- **Sketchboard:** 1) A phone book with a page being checked for order. 2) A row of page boxes with the last one half full.
- **Docs:** https://playwright.dev/docs/api-testing · research/03-demo-app.md section 7.1
- **VERIFY:** Orderly's query parameter names for page, size, sort and filter must come from its OpenAPI document.
- **Real on screen:** Orderly /customers paging and sorting, DevTools Network panel showing the query string on each GET /api/customers and the total in the response. Then Orderly's /api/docs page with the list parameters. Then UI mode with each edge case as a step.
- **Story beat:** The mobile app scrolls through every customer page, so the tester checks Orderly's last page, empty filter and sort ties.

#### 28.6 Test data builders with Faker, and cleanup
- **Type:** demo · **Length:** 6 min
- **Goal:** Create valid test data with a builder, and leave the workspace clean.
- **Why:** Copy-pasted payloads break together when one field changes. Shared leftovers make parallel tests collide. A builder plus a clear cleanup rule fixes both.
- **Real example:** A customer builder with `@faker-js/faker` and overrides; cleanup through Orderly's `POST /api/test/reset`, named scenarios through `POST /api/test/seed`, and one workspace per worker.
- **Analogy:** A builder is a cookie cutter: same shape every time, and you choose the topping.
- **Demo:** Browser: generated customers appearing in the table · IDE: a builder function with defaults and overrides, a seeded Faker for repeatable values, a fixture that creates data and removes it after `use`, then the reset endpoint as the broad option · Run: parallel run with no collisions.
- **Interview questions:** 1) What is a test data builder? 2) Delete what you created, or reset everything: when is each right? 3) How do you keep parallel tests from sharing data?
- **Sketchboard:** 1) A cookie cutter and a tray of identical cookies with different toppings. 2) A fixture drawn as "create", "use", "tidy up".
- **Docs:** research/04-integrations.md section 9 · research/03-demo-app.md section 7.1 · https://playwright.dev/docs/test-fixtures
- **VERIFY:** `@faker-js/faker` is 10.6.0; confirm its seeding call. Testcontainers (12.2.2, in `globalSetup` or a worker fixture, needs Docker on the runner) is a one-sentence mention for teams with a real database.
- **Real on screen:** Orderly /customers showing generated customers appearing, then Orderly's /api/docs page for the test reset endpoint. Then https://playwright.dev/docs/test-fixtures, its part on creating a fixture. Then a parallel run in the terminal finishing with no collisions.
- **Story beat:** The mobile team's tests and ours share Orderly workspaces, so the tester builds fresh data per test and cleans up after it.

#### 28.7 GraphQL requests
- **Type:** demo · **Length:** 5 min
- **Goal:** Send GraphQL queries and mutations with the same request context and assert them correctly.
- **Why:** GraphQL usually has one address and often answers with a success status even when the body reports errors. A status check alone passes on a failed query.
- **Real example:** Orderly's small GraphQL endpoint over the same data: query customers, run one mutation, send one invalid query.
- **Analogy:** REST is ordering set meals by number; GraphQL is writing your own order on one slip.
- **Demo:** Browser: the same data in the customers table · IDE: `request.post` with `data` holding the query and variables, assert the data part, then assert the errors part for the invalid query; a small helper that takes query and variables · Run: UI mode showing the request body.
- **Interview questions:** 1) How do you test a GraphQL API with Playwright? 2) Why is the status code not enough for GraphQL? 3) How does a GraphQL request differ from a REST call?
- **Sketchboard:** 1) A set-meal board next to a blank order slip. 2) Many REST doors on one side, a single GraphQL door on the other.
- **Docs:** https://playwright.dev/docs/api-testing · research/03-demo-app.md section 7.1
- **VERIFY:** Orderly's GraphQL path, schema and error behaviour come from the app once built.
- **Real on screen:** Orderly's planned GraphQL endpoint called from the page, DevTools Network panel showing the single POST with its query in the Payload tab and an errors part in the response. Then https://playwright.dev/docs/api-testing. Then UI mode showing the request body.
- **Story beat:** The mobile team prefers GraphQL, so the tester learns that a success code from Orderly can still hide a failed query.

#### 28.8 Interview corner: serious API testing
- **Type:** interview · **Length:** 6 min
- **Goal:** Answer the questions that show depth in API testing.
- **Why:** These answers show you test rules and contracts, not only that an endpoint replies.
- **Real example:** Answers use Orderly's roles, 409 and 422 cases, ETag flow and customers list.
- **Analogy:** It is the second interview, where the easy questions are over.
- **Demo:** none
- **Interview questions:** 1) How do you test permissions through the API? 2) Give three negative tests for a create endpoint. 3) What does an idempotency key protect against? 4) How do you validate a response schema? 5) How do you test pagination and sorting? 6) What is your test data and cleanup strategy? 7) What is special about asserting GraphQL responses?
- **Sketchboard:** 1) Question cards with badges, a lock, a receipt and a customs form. 2) A checklist drawn as seven ticked boxes with icons.
- **Docs:** https://playwright.dev/docs/api-testing · research/03-demo-app.md section 7.1
- **Real on screen:** Short clips answer each card: the viewer's refusal in the Network panel, the ETag header on Orderly's customer GET, the schema on the /api/docs page, and the UI mode list of negative cases. Then https://playwright.dev/docs/api-testing on screen.
- **Story beat:** The mobile lead reviews the API suite, and the tester explains why it finds real defects, not only answers.

### Section 29: UI and API together  (6 lectures, about 35 min)
The learner combines both layers in one test: fast setup by API, real checks in the UI, and API checks behind UI actions. By the end they can choose the cheapest level for any check and show the time saved with real numbers.

#### 29.1 Seed by API, assert in the UI
- **Type:** demo · **Length:** 6 min
- **Goal:** Create test data through the API and verify it in the browser.
- **Why:** Building data by clicking through forms is slow and fails for reasons unrelated to the check. The docs name this use directly: prepare server state by API, then test the UI.
- **Real example:** Create an Orderly customer and order by API, then open the customers table and assert the row.
- **Analogy:** The stage crew sets the scene before the curtain, so the play starts at the scene you came for.
- **Demo:** Browser: the table with the seeded row, no form filling · IDE: a fixture that uses `request` to create the data, the test with `page` that filters the table and asserts the row, cleanup after `use` · Run: UI mode, the API step and UI steps on one timeline.
- **Interview questions:** 1) Why set up test data through the API? 2) When should a test still use the UI to create data? 3) Where does the setup code belong?
- **Sketchboard:** 1) Stagehands arranging furniture behind a closed curtain. 2) API arrow filling a database box, then a browser reading from it.
- **3D scene (Three.js):** A packet labelled "create" shoots straight into the server tower, then a browser block opens and the new record slides into view on its page.
- **Docs:** https://playwright.dev/docs/api-testing · https://playwright.dev/docs/test-fixtures
- **Real on screen:** Orderly /customers showing the API-created row, DevTools Network panel showing only the list request and no form submission. Then https://playwright.dev/docs/api-testing, its part on preparing server state. Then UI mode with the API step and UI steps on one timeline.
- **Story beat:** The mobile launch needs faster tests, so the tester creates Orderly data by API and keeps the browser for what users see.

#### 29.2 Act in the UI, assert by API: the audit log
- **Type:** demo · **Length:** 6 min
- **Goal:** Perform an action in the browser and verify its effect through the API.
- **Why:** A toast saying "Saved" is not proof. The docs call this validating post-conditions: the API shows what the server stored.
- **Real example:** Edit a customer in Orderly's UI, then read the admin audit log, which records every API call in the workspace.
- **Analogy:** After paying at the till, you check the bank statement, not only the receipt.
- **Demo:** Browser: edit and save, toast appears · IDE: after the UI step, call the API through `page.request` and assert the stored record and the audit entry; wrap the read in `expect.poll` in case the entry arrives late · Run: UI mode, then the same check failing against the buggy build.
- **Interview questions:** 1) Why verify a UI action through the API? 2) When would you use `expect.poll` here? 3) Why can `page.request` call the API without a separate login?
- **Sketchboard:** 1) A shopper comparing a receipt with a bank statement. 2) Browser arrow to server, then a second arrow from test to server asking "what did you store?".
- **3D scene (Three.js):** A hand presses a button inside the browser block, a packet flows to the server, and a second packet labelled "check" reads the "audit log" shelf, which shows the new entry.
- **Docs:** https://playwright.dev/docs/api-testing · https://playwright.dev/docs/test-assertions
- **VERIFY:** How the audit log is exposed by API, and which planted defect of the buggy build fits, come from the app once built.
- **Real on screen:** Orderly /customers/:id/edit saved with the toast visible, DevTools Network panel showing the PUT and its response. Then https://playwright.dev/docs/api-testing, its part on validating postconditions, and https://playwright.dev/docs/test-assertions, its part on polling assertions. Then UI mode with the stored record checked.
- **Story beat:** A toast said saved, but the mobile app saw old data, so the tester checks what Orderly's server really stored.

#### 29.3 Log in by API, reuse the session in the browser
- **Type:** demo · **Length:** 6 min
- **Goal:** Sign in with one API call and start browser tests already signed in.
- **Why:** Logging in through the form in every test wastes time and puts every test at the mercy of the login page. Storage state is interchangeable between `APIRequestContext` and `BrowserContext`.
- **Real example:** `POST /api/auth/login` on Orderly in a setup project, state saved once, browser projects depend on it.
- **Analogy:** You get the wristband at the entrance once and walk into every hall.
- **Demo:** Browser: tests opening straight on the dashboard · IDE: a setup test using `request.post` with `form`, `request.storageState({ path })` under `playwright/.auth`, the project with `storageState` and `dependencies: ['setup']`, the folder in `.gitignore` · Run: HTML report with the setup project listed first.
- **Interview questions:** 1) How do you avoid logging in through the UI in every test? 2) Why a setup project and not `globalSetup`? 3) Why must the state file stay out of the repository?
- **Sketchboard:** 1) A visitor with a wristband walking past several doors. 2) Setup box producing a "state" card handed to three browser boxes.
- **3D scene (Three.js):** A packet labelled "login" brings back a key card from the server, the card is carried into a browser's glass room, and the room's door opens already signed in.
- **Docs:** https://playwright.dev/docs/auth · https://playwright.dev/docs/api-testing
- **Real on screen:** https://playwright.dev/docs/auth, its part on authenticating with an API request in a setup project. Then Chrome DevTools Application panel showing the Orderly session cookie, and the HTML report from npx playwright show-report with the setup project listed first and tests opening straight on /dashboard.
- **Story beat:** The login page is shared by web and mobile staff, so the tester signs in once by API and lets every browser test start inside.

#### 29.4 Mocking by GraphQL operation
- **Type:** demo · **Length:** 6 min
- **Goal:** Mock one GraphQL operation and let the others reach the server.
- **Why:** All GraphQL calls share one address, so a URL pattern cannot pick one. The handler must read the request body and decide by operation name.
- **Real example:** An Orderly page that reads through GraphQL: mock the customers query to return an empty list and check the empty state, while other operations stay real.
- **Analogy:** All post arrives at one desk, so the clerk reads the subject line to decide who handles it.
- **Demo:** Browser: the page showing its empty state · IDE: `page.route` on the GraphQL endpoint, `route.request().postDataJSON()` to read the operation, `route.fulfill({ json })` for the match and `route.fallback()` for the rest; move it into a small helper · Run: UI mode with one fulfilled and several real requests.
- **Interview questions:** 1) Why can you not mock GraphQL by URL alone? 2) How do you pick one operation to mock? 3) What should happen to operations you did not mock?
- **Sketchboard:** 1) A clerk at one desk sorting letters by subject line. 2) One door with many letters going in and one being swapped.
- **Docs:** https://playwright.dev/docs/mock · https://playwright.dev/docs/api/class-request · https://playwright.dev/docs/api/class-route
- **VERIFY:** Which Orderly page uses GraphQL, and its operation names, are not in the demo app checklist. `route.fallback` details as in 21.4.
- **Real on screen:** Orderly's planned GraphQL page with DevTools Network panel showing several POSTs to one address, each Payload naming a different operation. Then https://playwright.dev/docs/mock and the Request class page at https://playwright.dev/docs/api/class-request. Then UI mode with one fulfilled and several real requests.
- **Story beat:** The mobile team needs the empty-list screen checked, so the tester fakes one GraphQL query and leaves the rest of Orderly real.

#### 29.5 Choosing the level for a check, with a real speed comparison
- **Type:** demo · **Length:** 6 min
- **Goal:** Decide whether a check belongs at API level, UI level or both, and back it with measured times.
- **Why:** Putting every check in the browser gives a slow suite. The test pyramid says: many fast checks low down, few broad ones on top. Numbers from your own run make the case better than a slogan.
- **Real example:** Orderly customer validation rules: the same ten rules written once as UI tests and once as API tests, plus one UI test for the error summary.
- **Analogy:** You do not drive the whole car to test a light bulb.
- **Demo:** Browser: one UI validation test running · IDE: the two spec files side by side, same rules, different level · Run: both projects, then the HTML report's Speedboard tab to compare durations; say the measured numbers from this run only.
- **Interview questions:** 1) What is the test pyramid? 2) How do you decide whether a check is a UI or an API test? 3) What must still be tested through the UI?
- **Sketchboard:** 1) A light bulb on a tester next to a whole car on a road. 2) A pyramid with three plain-word layers and a clock beside each.
- **3D scene (Three.js):** Two tracks race to the same check: a long one through the browser block and a short direct one to the server, with a timer above each showing the difference.
- **Docs:** https://playwright.dev/docs/api-testing · https://playwright.dev/docs/test-reporters · https://playwright.dev/docs/best-practices
- **VERIFY:** No timing figures exist yet. Every number spoken must come from a logged real run of these two files.
- **Real on screen:** https://playwright.dev/docs/test-reporters, its part on the HTML reporter. Then both projects run in the terminal, and the HTML report from npx playwright show-report with its Speedboard tab comparing durations, numbers read only from that logged run.
- **Story beat:** Before the mobile launch the tester shows the team measured proof that most Orderly rule checks belong at the API level.

#### 29.6 Interview corner: UI and API together
- **Type:** interview · **Length:** 5 min
- **Goal:** Explain hybrid testing and test-level choices in interview answers.
- **Why:** "How do you make the suite faster and more stable?" is a standard senior question. This section is the answer.
- **Real example:** Answers use Orderly's seeded customer, audit log check, API login and the measured comparison.
- **Analogy:** It is packing the section into a small bag you can carry into the interview.
- **Demo:** none
- **Interview questions:** 1) How do you combine API and UI in one test? 2) Why verify a UI action through the API? 3) How is an API login reused in the browser? 4) How do you mock one GraphQL operation? 5) How do you choose the level for a check? 6) How would you speed up a slow end-to-end suite?
- **Sketchboard:** 1) Question cards with a stage crew, a bank statement, a wristband and a pyramid. 2) Browser and API boxes with arrows both ways around one server.
- **Docs:** https://playwright.dev/docs/api-testing · https://playwright.dev/docs/auth · https://playwright.dev/docs/mock
- **Real on screen:** Short clips answer each card: the UI mode timeline with API setup and UI steps, the setup project in the HTML report, the GraphQL operation in the DevTools Payload tab, and the Speedboard comparison. Then https://playwright.dev/docs/api-testing and https://playwright.dev/docs/auth on screen.
- **Story beat:** The API is tested, the mobile app ships, and the tester can tell the story of mixing UI and API checks at Orderly.
