# Role play: Explain what happens when you run a Playwright test

**Section 30** · Technical interview: Playwright architecture · about 10 minutes

## Your role

A test engineer interviewing for a senior automation role, using the Orderly suite as the example.

## The other person

**Marcus Lindqvist**, Principal engineer and interviewer. Has used several test tools for years. Calm and precise. Asks follow-up questions until the candidate either shows real understanding or starts guessing. Dislikes memorised definitions.

## The scenario

You are in the second interview round. The interviewer wants to know whether you understand the tool or only copy code. He asks about a run from the command to the report, about one click, about API tests, and about what a failure does.

## They open with

> Let's skip the CV. You type npx playwright test and press Enter. Walk me through what happens until the report is there.

## Your goals

- Describe the run in order: config loaded, web server and globalSetup, tests collected and multiplied by projects, then workers (Lectures 30.1, 30.2)
- Explain workers as separate processes: a file per worker and tests in order unless fullyParallel (Lecture 30.3)
- Describe one click: locator resolved, actionability checks, retries, mouse events in the browser (Lectures 30.6, 30.7)
- Explain that an API test sends HTTP from Node.js and starts no browser (Lecture 30.8)
- Explain that a failure discards the whole worker and beforeAll runs again in the new one (Lecture 30.10)

## What a strong answer contains

- Gives the order seen in 30.2's log: config, webServer, globalSetup, import of the test files, then each worker loads the config again and imports only its file
- Says that `--list` starts nothing and is the quick way to see which tests a config collects (Lecture 30.2)
- Says that a browser is a child process of a worker that asked for `page`, and fixtures are lazy (Lectures 30.1, 30.4, 30.8)
- Describes the click with the call-log steps: waiting for visible, enabled and stable, scrolling into view, retrying when something intercepts pointer events (Lectures 30.6, 30.7)
- Says that reporters run in the runner, and the worker writes the trace, video and screenshot (Lecture 30.9)

## Objections to expect (one at a time)

1. So every worker opens a browser when it starts, right?
2. If a click fails because of a spinner, would you add a sleep?
3. Does an API test in Playwright open a hidden browser under the hood?
4. A test fails, then passes on retry. Did it run in the same process both times?
5. What changes if the browser runs in a container on another machine?

## Udemy Practice Role Play fields

### Skills

Explain a Playwright run. Points: the runner loads the config, starts webServer and globalSetup, collects tests and multiplies them by projects (30.2); workers are separate processes, a file per worker unless fullyParallel (30.3); a browser starts only for tests that ask for page (30.1); click: resolve the locator, wait for visible, enabled, stable, retry if covered (30.6); API tests send HTTP from Node.js with no browser (30.8); a failure discards the worker and beforeAll runs again (30.10).

### Scenario

You are a test engineer in a second-round interview for a senior automation role. The interviewer wants to know whether you understand Playwright or only copy code. Use your Orderly suite (a back-office web app with customers and orders, tested with UI and API tests) as the example in every answer.

### Additional context

Play Marcus Lindqvist, principal engineer, calm and precise, dislikes memorised definitions. Open by asking what happens from npx playwright test to the report. Then raise one at a time: 1) Every worker opens a browser at start, right? 2) Would you add a sleep for a spinner? 3) Does an API test open a hidden browser? 4) Did a retried test run in the same process? 5) What changes with a remote browser? Push for concrete detail when answers are vague.
