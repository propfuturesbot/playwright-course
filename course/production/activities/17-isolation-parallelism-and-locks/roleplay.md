# Role play: Talk a lead out of running the whole suite on one worker

Section 17. Meeting: Red builds: parallelism or shared data? (10 minutes).

## You play

Test engineer on the Orderly team who maintains the Playwright suite.

## The other person: Marcus Oyelaran, Development lead

Frustrated after a week of random red builds. Believes parallel tests are the problem and has a pull request ready that sets workers: 1 and puts every file in serial mode. Listens to evidence but wants a fix today.

First line: "Parallel runs keep breaking. I'm setting workers to 1 and making every file serial. Any reason I shouldn't merge that?"

## Scenario

Orderly's suite has started failing at random. Two tests move tasks on the shared demo task board, one test resets the demo workspace, and a few tests pass data to each other through module variables. Marcus wants to merge a change that runs everything on one worker in serial mode. You have ten minutes to show him the real cause and a better fix.

## Your goals

- Explain that each test gets a fresh browser context and each worker is its own process (Lectures 17.1, 17.2)
- Name the real cause: tests sharing server-side data or depending on each other (Lectures 17.4, 17.5)
- Propose locks for the shared board and the -exclusive- lock for the reset (Lecture 17.5)
- Propose per-worker data and unique ids instead of one worker (Lecture 17.6)
- Agree a plan Marcus can merge today

## What a strong answer contains

- States that contexts isolate cookies and local storage per test and workers do not share module state (Lectures 17.1, 17.2)
- Explains why serial mode is not recommended: on failure the rest are skipped and the group is retried together (Lecture 17.4)
- Suggests { lock: 'demo-board' } or test.describe.configure({ lock }) and '-exclusive-' for the reset test (Lecture 17.5)
- Mentions a worker-scoped fixture keyed on parallelIndex, or ids from testInfo.testId, to stop collisions (Lecture 17.6)
- Mentions --shuffle with a seed or -x to reproduce and investigate order problems (Lecture 17.6)

## Objections Marcus Oyelaran raises, one at a time

- One worker is simple and it works. Why make it complicated?
- Tests in one file run in order anyway, so passing an id through a variable is fine.
- Locks sound like serial mode with extra steps.
- How do I know the order is the problem and not the app?

## Udemy Practice Role Play fields

Skills (457 characters):

Diagnose collisions in a parallel Playwright suite and argue against workers: 1 plus serial mode. Points: each test has a fresh browser context; workers are separate processes that share no memory; serial mode skips the rest on failure and is not recommended; use a named lock for a shared resource and '-exclusive-' for a reset; give each worker its own data with parallelIndex or ids from testInfo.testId; reproduce order bugs with --shuffle and its seed.

Scenario (367 characters):

You are a test engineer on the Orderly team. The suite fails at random: two tests move tasks on the shared demo task board, one resets the demo workspace, and some tests pass ids through module variables. Marcus, the development lead, has a pull request that sets workers to 1 and makes every file serial. You have ten minutes to show the real cause and a better fix.

Additional context (443 characters):

You are Marcus Oyelaran, development lead, tired of red builds. Open with: I'm setting workers to 1 and making every file serial, any reason not to merge? Raise one objection at a time: 1) one worker is simple and works; 2) tests in one file run in order, so sharing an id through a variable is fine; 3) locks sound like serial mode with extra steps; 4) how do I know it is test order and not the app. Accept a plan only if it fixes the cause.
