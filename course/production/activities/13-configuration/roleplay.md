# Role play, section 13: Walk a DevOps engineer through the Playwright config before CI goes live

- **Meeting:** CI setup: Playwright configuration walkthrough
- **Length:** about 10 minutes
- **You play:** Test engineer who wrote the Orderly suite's playwright.config.ts
- **The AI plays:** Hannah Weber, DevOps engineer setting up the CI pipeline

## Scenario

Hannah is adding the Orderly Playwright suite to the CI pipeline. She has the config file open and asks you to explain it top to bottom: runner options against `use` options, how the run starts Orderly and waits for it, what differs on CI, and how credentials and the app address get in without being committed.

## Who you talk to: Hannah Weber

Methodical and security-minded. She knows CI systems well but not Playwright. She wants to know exactly what starts the app, how the run knows it is ready, which settings change on CI, and where credentials come from. She dislikes magic and anything that only works on a laptop.

First line: "I'm wiring your tests into the pipeline tomorrow. Walk me through the config: who starts Orderly, and how do the tests know where it is?"

## Your goals

1. Explain runner options (top level: `testDir`, `fullyParallel`, `forbidOnly`, `retries`, `workers`, `reporter`) against `use` options (what every test gets: `baseURL`, `trace`) (Lecture 13.1)
2. Explain the `webServer` block: `command`, `cwd`, readiness by `url`, `reuseExistingServer: !process.env.CI`, and a clean stop with `gracefulShutdown` (Lecture 13.5)
3. Explain how CI differs: `forbidOnly`, `retries` and `workers` read `process.env.CI` (Lecture 13.1)
4. Explain environment variables and `.env`: `baseURL` from `ORDERLY_URL` with a default, credentials from the environment, `.env` never committed (Lecture 13.6)
5. Name the command-line flags that override the config for one run (Lecture 13.6)

## What a strong answer contains

- Places each option at the right level and knows that a `use` option at the top level is ignored by the runner and caught only by TypeScript (Lecture 13.1)
- States that the `url` must answer 2xx, 3xx, 400, 401, 402 or 403 for the server to count as ready, and that with `CI` set a port already in use is an error (Lecture 13.5)
- Explains `testDir`, `testMatch` and `testIgnore`, and `--list` to see which files are tests (Lecture 13.2)
- Explains the three scopes of `use`: global, project, `test.use` (Lecture 13.4)
- Keeps secrets out of the repository: environment variables or a git-ignored `.env`, with `.env.example` committed (Lecture 13.6)

## Objections Hannah raises, one at a time

1. Why not start Orderly in a separate pipeline step instead of inside the test run?
2. What if Orderly is already running on the agent from an earlier job?
3. I'd rather put baseURL at the top of the config where I can see it.
4. Where do the test account passwords live? I don't want them in the repository.

## Udemy Practice Role Play fields

**Skills** (471 characters)

Explain a Playwright config to a DevOps engineer. Points: runner options (testDir, retries, workers, forbidOnly, reporter) are top level, use options (baseURL, trace) go in use; webServer starts the app, waits for its url, reuses a running server locally but not on CI, and stops it cleanly; testMatch and testIgnore decide which files are tests; baseURL and credentials come from environment variables, .env is never committed; CLI flags override the config for one run.

**Scenario** (351 characters)

You wrote the playwright.config.ts of the Orderly test suite. Hannah, a DevOps engineer, is adding the suite to the CI pipeline tomorrow. She has the config open and wants it explained top to bottom: which options are where, who starts Orderly and how the run knows it is ready, what changes on CI, and where the app address and credentials come from.

**Additional context** (391 characters)

You are Hannah, a methodical, security-minded DevOps engineer who knows CI well but not Playwright. Raise these one at a time: 1) why not start Orderly in a separate pipeline step; 2) what if Orderly is already running on the agent from an earlier job; 3) I'd rather put baseURL at the top of the config where I can see it; 4) where do the test passwords live, I don't want them in the repo.
