# 16.1 What a project is

- **Type:** demo
- **Code:** `projects.config.ts`, `order-form.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

One test file, three projects. `projects.config.ts` names a `desktop` project (`devices['Desktop Chrome']`), a
`mobile` project (`devices['Pixel 5']`) and a `german` project (Desktop Chrome plus `locale: 'de-DE'`).
`order-form.spec.ts` signs in, opens `/orders/new`, checks the "Due date" field and logs the project name, the
viewport width and `navigator.language`. The run lists the one test three times, with the project name in
brackets in front.

## Commands on camera

```sh
npx playwright test -c course/lessons/16-01-what-a-project-is/projects.config.ts
```

Real result on 2026-12-13:

```text
Running 3 tests using 1 worker

desktop: 1280px wide, en-US
  ✓  1 [desktop] › …/order-form.spec.ts:4:1 › the order form opens (124ms)
mobile: 393px wide, en-US
  ✓  2 [mobile] › …/order-form.spec.ts:4:1 › the order form opens (129ms)
german: 1280px wide, de-DE
  ✓  3 [german] › …/order-form.spec.ts:4:1 › the order form opens (121ms)

  3 passed (1.2s)
```

`--project=german` runs just one of them.

## Deliberate failure

None.

## VERIFY

- Resolved: "a logical group of tests running with the same configuration" and the project properties (`name`,
  `use`, `testMatch`, `retries`, `timeout`, ...) are from https://playwright.dev/docs/test-projects and the
  TestProject page.
- Open: the default language of the desktop and mobile projects comes from the machine (en-US here).
