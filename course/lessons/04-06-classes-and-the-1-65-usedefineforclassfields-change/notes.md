# 4.6 Classes, and the 1.65 `useDefineForClassFields` change

- **Type:** demo
- **Code:** `login-page.ts`, `login-page.spec.ts`, `broken-login-page.txt`, `tsconfig.legacy-fields.json`
- **Playwright:** 1.66.0

## What it demonstrates

A tiny page object for the Orderly sign-in page. `login-page.ts` declares its fields and assigns the locators in
the constructor, after `page` exists, as the docs' page object example does; `login-page.spec.ts` drives `/login`
with it and lands on the dashboard. `broken-login-page.txt` is the short form many tutorials show (field
initializers that read the constructor parameter property `page`). Since Playwright 1.65 follows
`useDefineForClassFields`, those initializers run before the constructor body, and the test throws. The other fix,
`"useDefineForClassFields": false` in a tsconfig (`tsconfig.legacy-fields.json`), makes the old form run again;
we show it and do not choose it, because it brings back legacy class semantics for the whole project.

## Commands on camera

```sh
npx playwright test course/lessons/04-06-classes-and-the-1-65-usedefineforclassfields-change
```

Real result on 2026-12-12 (chromium, `python3 course/tools/verify-lesson.py`):

```text
  ✓  1 [chromium] › course/lessons/04-06-classes-and-the-1-65-usedefineforclassfields-change/login-page.spec.ts:4:1 › sign in through the page object (246ms)

  1 passed (1.0s)

VERIFY PASS
```

## Deliberate failure

Replace the content of `login-page.ts` with the content of `broken-login-page.txt` (do not commit it). Real
output on 2026-12-12 (the two files were copied into a temporary `tmp/` folder in this lesson, then deleted):

```text
  1) [chromium] › …/tmp/login-page.spec.ts:4:1 › sign in through the page object

    TypeError: Cannot read properties of undefined (reading 'getByLabel')
       at course/lessons/04-06-classes-and-the-1-65-usedefineforclassfields-change/tmp/login-page.ts:6

      4 | // field initializers run before the constructor body.
      5 | export class LoginPage {
    > 6 |   readonly email = this.page.getByLabel('Email');
        |                              ^
```

`npx tsc -p tsconfig.json --noEmit` on the same file, real output:

```text
course/lessons/04-06-classes-and-the-1-65-usedefineforclassfields-change/tmp/login-page.ts(6,25): error TS2729: Property 'page' is used before its initialization.
course/lessons/04-06-classes-and-the-1-65-usedefineforclassfields-change/tmp/login-page.ts(7,28): error TS2729: Property 'page' is used before its initialization.
course/lessons/04-06-classes-and-the-1-65-usedefineforclassfields-change/tmp/login-page.ts(8,32): error TS2729: Property 'page' is used before its initialization.
```

The same broken class with the legacy option, real run on 2026-12-12:

```sh
npx playwright test course/lessons/04-06-classes-and-the-1-65-usedefineforclassfields-change/tmp --tsconfig course/lessons/04-06-classes-and-the-1-65-usedefineforclassfields-change/tsconfig.legacy-fields.json
```

```text
  ✓  1 [chromium] › …/tmp/login-page.spec.ts:4:1 › sign in through the page object (236ms)

  1 passed (953ms)
```

## VERIFY

- Resolved: research/01, release notes 1.65: "TypeScript class fields follow `useDefineForClassFields` from
  tsconfig (on for ES2022+ targets and when `target` is unset). A field initializer that reads a constructor
  parameter property ... now throws. Fix: initialize in the constructor or set `"useDefineForClassFields": false`."
  The repo's tsconfig has `"target": "ES2022"`, so the option is on; the real runs above agree.
- Resolved: `useDefineForClassFields` is in the list of tsconfig options Playwright reads, and `--tsconfig <path>`
  is a `test` CLI option (research/01).
- Resolved: labels from the running app: "Email", "Password", button "Sign in", heading "Dashboard".
- Resolved: `npx eslint course/lessons/04-06-classes-and-the-1-65-usedefineforclassfields-change` is clean.
- TODO(recording): https://playwright.dev/docs/release-notes at the 1.65 entry; https://playwright.dev/docs/pom at
  its page object example; the fixed class driving `/login` in the headed browser.
