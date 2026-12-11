# 6.2 Your first test, on demo.playwright.dev/todomvc

- **Type:** demo
- **Code:** `todo.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

A test written from an empty file in three steps, marked by the comments Go, Do, Check: `page.goto()` opens the
page, `fill()` and `press('Enter')` add a to-do, and two web-first assertions check the result (`toBeVisible` on the
new item, `toHaveText` on the counter). The assertions retry on their own until the page agrees or the 5 second
`expect` timeout runs out, so there is no sleep and no manual read-then-compare.

The test is tagged `@external` because it needs the public internet. The config leaves `@external` out of the
default run (`grepInvert`), and the `external` project runs only those tests.

## Commands on camera

```sh
npx playwright test todo.spec.ts --project=external --headed
npx playwright test todo.spec.ts --project=external
```

Real result on 2026-12-10: `1 passed` for both. A plain `npx playwright test todo.spec.ts` answers
`Error: No tests found.`, because the default run leaves `@external` out.

## Deliberate failure

None.

## VERIFY

- Resolved: locators come from an accessibility snapshot of the live page on 2026-12-10, not from memory:
  the input is `textbox "What needs to be done?"` (its name comes from the placeholder), each item is a `listitem`
  with a `checkbox "Toggle Todo"`, and the page has the test ids `todo-item`, `todo-title` and `todo-count`.
  The counter reads `1 item left`, `2 items left`, `0 items left`.
- Resolved: `page.goto()` waits for the `load` event. The real call log says `waiting until "load"`.
- Open: no local fallback exists yet for the day the public page is down. Orderly has no TodoMVC page.
- Open: Pick Locator was not used (it is interactive). Check on camera that it offers the same locators.
