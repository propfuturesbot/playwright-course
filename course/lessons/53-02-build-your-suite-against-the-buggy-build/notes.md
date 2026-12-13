# 53.2 Build: your suite against the buggy build

- **Type:** demo
- **Code:** `capstone.config.ts`, `order-total.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One suite, two builds, only configuration in between: `capstone.config.ts` has a `normal` project and a `buggy`
project whose `extraHTTPHeaders` send `x-orderly-build: buggy` (Orderly's buggy build, `app/server/src/build.ts`;
the header covers the page and the `request` fixture). `order-total.spec.ts` is one new test from the plan (orders
are high risk): the order form shows $13.50 for three Notebook A5, and the saved order must show the same. The
second test (a new customer is saved) passes on both builds. This lecture shows exactly one planted defect; the
others stay hidden for the students.

## Commands on camera

```sh
npx playwright test -c course/lessons/53-02-build-your-suite-against-the-buggy-build/capstone.config.ts
```

Real result on 2026-12-13 (local, Orderly started by `webServer`): `1 failed`, `3 passed (6.6s)`. The failure, on
`[buggy]` only:

```text
Error: expect(locator).toHaveText(expected) failed
Locator:  getByTestId('order-total')
Expected: "$13.50"
Received: "$4.50"
  14 × locator resolved to <dd data-testid="order-total">$4.50</dd>
```

The form computed $13.50 itself; the server's total ignores the quantity. The call log proves it is the app, not a
slow page: the value was $4.50 on all 14 polls. The same in CI: run 49136083947 (53.3), buggy job.

## Deliberate failure

The buggy project is the deliberate failure.

## VERIFY

- Resolved: the buggy build is selected only by the header or `?build=buggy`; routes, labels and test ids are the
  same (Orderly API tests, `app/server/test/build.test.ts`).
- Resolved: the one defect shown is the order total; no other planted defect is named in this lecture.
