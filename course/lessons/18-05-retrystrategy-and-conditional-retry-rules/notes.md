# 18.5 `retryStrategy` and conditional retry rules

- **Type:** demo
- **Code:** `retry-rules.config.ts`, `retry-rules.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

`retries` as a list of rules: `{ count: 1 }` for any failure, `count: 3` when the error matches
`/Target crashed|worker process exited/` (the docs' crash example) and `count: 3` for `/503 Service Unavailable/`
(the server restarting). The largest `count` among the rules that match the failed attempt applies.
`retryStrategy: 'deferred'` queues retries after the tests that have not run yet. In the spec, "the server answers
503 twice" uses Orderly's fail switch (`x-orderly-fail: 503`, PLANTED on the first two attempts, like a server
restarting) and passes on its third attempt: flaky. "a real bug fails every time" (PLANTED wrong title, standing in
for a product bug) gets only one retry and fails. Both retries run after "the locators page opens".

## Commands on camera

```sh
npx playwright test -c course/lessons/18-05-retrystrategy-and-conditional-retry-rules/retry-rules.config.ts
```

Real result on 2026-12-13, video on and slowMo 500, with the three rules (exit code 1, paths shortened):

```text
Running 3 tests using 1 worker

  ✘  1 retry-rules.spec.ts:3:1 › the server answers 503 twice (801ms)
  ✘  2 retry-rules.spec.ts:15:1 › a real bug fails every time (1.7s)
  ✓  3 retry-rules.spec.ts:23:1 › the locators page opens (812ms)
  ✘  4 retry-rules.spec.ts:3:1 › the server answers 503 twice (retry #1) (796ms)
  ✘  5 retry-rules.spec.ts:15:1 › a real bug fails every time (retry #1) (1.7s)
  ✓  6 retry-rules.spec.ts:3:1 › the server answers 503 twice (retry #2) (701ms)
...
  1 failed
    retry-rules.spec.ts:15:1 › a real bug fails every time
  1 flaky
    retry-rules.spec.ts:3:1 › the server answers 503 twice
  1 passed (8.0s)
```

The 503 attempts fail with `expect(response).toBeOK() failed` and a call log ending `← 503 Service Unavailable`.

## Deliberate failure

The run itself is the failure the lecture shows: the planted bug test fails after its single retry.

## VERIFY

- Resolved: `retries` as `Array<{ count, condition? }>`, "the largest count among the entries that apply", and
  `retryStrategy: 'immediate' | 'deferred' | 'isolated'` (default `'immediate'`; deferred = queued after tests
  that have not yet run) from the TestConfig types of @playwright/test 1.66.0
  (node_modules/playwright/types/test.d.ts) and https://playwright.dev/docs/api/class-testconfig.
- Resolved: Orderly's `x-orderly-fail` switch (app/server/CONTRACT-NOTES.md, "Switches").
- Open: none.
- Resolved: this folder fails on purpose, so the root `playwright.config.ts` lists it in `testIgnore`; the
  plain `npx playwright test` run (and CI) skips it. Run it with the command above.
