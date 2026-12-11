# 6.6 UI mode and codegen: first look

- **Type:** demo
- **Code:** `todo-list.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

UI mode on two hand-written TodoMVC tests (one `test.describe`, tagged `@external`): the test list, the timeline,
the actions list with the page as it was at each step, and watch mode re-running a test on save. Then codegen:
record two actions and one 'assert visibility' on the same page, and compare the draft with the hand-written
test. Last, Pick Locator on an Orderly page.

## Commands on camera

```sh
npx playwright test --ui
npx playwright codegen demo.playwright.dev/todomvc
npm run app
npx playwright codegen localhost:4100/login
```

Headless check of the spec on 2026-12-10: `npx playwright test todo-list --project=external` gave `2 passed`.

## Deliberate failure

None.

## VERIFY

- Resolved: the locators in `todo-list.spec.ts` come from the live page (see the notes of 6.2), including
  `checkbox "Toggle Todo"` and the counter text `2 items left` and `0 items left`.
- Open: UI mode and codegen are interactive and were not run here. Check on camera how UI mode shows the
  `external` project and the `@external` tests (the config leaves them out of the default run), and choose the
  project in UI mode's filter if needed.
- Open: the recorded code must come from a real codegen session. It is not in the repository yet. When it is
  recorded, save it in this folder under a name that does not end in `.spec.ts` if its lines are longer than
  68 characters, and name it on the `Code` line above.
- Open: `npx playwright codegen localhost:4100/login` needs Orderly running (`npm run app`); not run here.
