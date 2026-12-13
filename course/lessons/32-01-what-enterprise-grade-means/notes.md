# 32.1 What "enterprise-grade" means

- **Type:** concept
- **Code:** `newcomer.spec.ts`, `customers-page.ts`, `env.ts`, `orderly.config.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

The three pressures (many people, many years, many environments) as three small habits in real code.
`newcomer.spec.ts` is the test a new person writes on day one: it names no host and no raw locator. Its customers
page locators live in one place, `customers-page.ts`, so a redesign is one edit there. Where Orderly runs is read
once, in `env.ts` (`ORDERLY_URL`, default `http://localhost:4100`), and checked when the config loads, so a bad
value stops the run before any browser opens, with one clear message. The test makes its own workspace and its own
customer with a unique name, so it can run beside any other test.

## Commands on camera

```sh
npx playwright test -c course/lessons/32-01-what-enterprise-grade-means/orderly.config.ts
```

Real result on 2026-12-13 (macOS, Orderly on a private port with the same seed):

```text
Running 1 test using 1 worker

  ✓  1 [chromium] › …/newcomer.spec.ts:8:1 › a new customer shows in the list (996ms)

  1 passed (1.3s)
```

## Deliberate failure

A bad environment value, run on 2026-12-13, nothing to revert:

```sh
ORDERLY_URL=nope npx playwright test -c course/lessons/32-01-what-enterprise-grade-means/orderly.config.ts
```

```text
Error: ORDERLY_URL is not a URL: "nope"
    at orderlyUrl (…/env.ts:6:11)
```

No test runs and no browser opens.

## VERIFY

- Resolved: `URL.canParse` (Node 22); the config is loaded before any test runs, so the error stops the run.
- Resolved: the customers page's search label "Search customers" and table name "Customers"
  (`app/web/src/pages/Customers.tsx`).
- Open: the forty contributors and three environments are the outline's story, not something this run shows.
