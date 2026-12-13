# 18.3 Retries and the worker-restart model

- **Type:** demo
- **Code:** `five-tests.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Five tests in one file, one worker, `test.describe.configure({ retries: 1 })` (retries are off by default). A
`beforeAll` prints the worker's process id; every test prints its title, attempt and process id. Test "three" fails
on its first attempt (PLANTED: it expects a wrong title when `testInfo.retry` is 0; said out loud on camera). The
log shows the whole story: the first process runs one, two and three; after the failure a new process starts,
`beforeAll` runs again, and the new worker starts with the failed test, then runs four and five.

## Commands on camera

```sh
npx playwright test
```

(generated recording config). Real result on 2026-12-13, video on and slowMo 500 (pids differ every run):

```text
Running 5 tests using 1 worker

beforeAll in worker pid 80776
one, attempt 1, pid 80776
  ✓  1 [chromium] › five-tests.spec.ts:19:1 › one
two, attempt 1, pid 80776
  ✓  2 [chromium] › five-tests.spec.ts:24:1 › two
three, attempt 1, pid 80776
  ✘  3 [chromium] › five-tests.spec.ts:28:1 › three (1.7s)
beforeAll in worker pid 80912
three, attempt 2, pid 80912
  ✓  4 [chromium] › five-tests.spec.ts:28:1 › three (retry #1)
four, attempt 1, pid 80912
  ✓  5 [chromium] › five-tests.spec.ts:35:1 › four
five, attempt 1, pid 80912
  ✓  6 [chromium] › five-tests.spec.ts:39:1 › five
...
  1 flaky
    [chromium] › five-tests.spec.ts:28:1 › three
  4 passed (5.9s)
```

## Deliberate failure

The planted first-attempt failure of "three" is in the committed code on purpose (that is the lesson). Its error:
`Expected pattern: /Wrong title/`, `Received string: "Locators practice · Orderly"`, `Timeout: 1000ms`.

## VERIFY

- Resolved: on any failure the worker process is discarded with its browser and a new one starts; `beforeAll`
  runs again in the new worker; with retries the new worker starts with the failed test; by default failing tests
  are not retried; a test that passes on retry is "flaky" (https://playwright.dev/docs/test-retries).
- Open: the outline's trace viewer moment needs a window and is not part of the recorded run.
