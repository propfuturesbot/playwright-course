# 6.1 Anatomy of a test: `test`, `expect` and the `page` fixture

- **Type:** demo
- **Code:** `example.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The example test that `npm init playwright@latest` writes, read line by line: the import of `test` and `expect`,
the title, the async callback that receives `{ page }`, `page.goto()`, one `getByRole` locator, one action and two
web-first assertions (`toHaveTitle`, `toBeVisible`). Nothing in the file launches or closes a browser: the runner
hands each test its own `page`.

`example.spec.ts` is the file create-playwright generated on 2026-12-10 (with `@playwright/test` 1.66.0), with
two changes and no others:

1. Each test carries `{ tag: '@external' }`, because it opens `https://playwright.dev/` and this repository keeps
   tests that need the internet out of the default run. The learner's own scaffolded file has no tag.
2. The last assertion is wrapped over three lines to fit the 68-character limit. In the scaffold it is one line.

## Commands on camera

```sh
npx playwright test example.spec.ts --project=external --headed
npx playwright test example.spec.ts --project=external
```

Real result on 2026-12-10 (headless): `2 passed`.
In the learner's own scaffolded project the command is plain `npx playwright test`.

## Deliberate failure

None.

## VERIFY

- Resolved: the file content was taken from a real create-playwright run, not from memory, and it passes against the
  live playwright.dev (link "Get started", heading "Installation").
- Open: the test depends on a third-party site. If playwright.dev renames the link or the heading, re-run before
  filming.
- Open (decision for the course owner): the tag is one extra part to explain in an "anatomy" lecture. The
  alternative is an untagged anatomy test against Orderly's public page.
