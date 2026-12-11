# Lesson format

Every lecture that shows code has one folder in `course/lessons/`. What is on screen in a video is rendered from
the files in that folder, so they must run. `npm run lint:lessons` checks the rules below and prints a table of
the lectures it found.

## Folder

```
course/lessons/SS-LL-slug/
  notes.md        what the lecture shows, the commands, the planned failure, open questions
  *.spec.ts       the code on screen (a demo may also name other files, see "Code" below)
```

- `SS` is the section and `LL` the lecture, two digits each: lecture 6.3 is `06-03-...`.
- `slug` is the lecture title in lower case, with every run of other characters turned into one hyphen:
  "The same test idea on Orderly" becomes `the-same-test-idea-on-orderly`.
- Folders that start with `_` are not lectures. `_shared/` holds small helpers that lessons may import before the
  course teaches fixtures.
- Concept and interview lectures have no code. They need no folder.

## notes.md

```markdown
# 6.3 The same test idea on Orderly

- **Type:** demo
- **Code:** `customers.spec.ts`, `no-web-server.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates
## Commands on camera
## Deliberate failure
## VERIFY
```

- The heading is the lecture number and the exact title from the outline.
- `Type` is `demo`, `concept` or `interview`.
- `Code` names every file the lecture shows, in backticks: a file in the lesson folder, or a path from the
  repository root (for example `playwright.config.ts`). A demo names at least one, and every named file must exist.
- **What it demonstrates:** two to five sentences.
- **Commands on camera:** the exact commands, each with the result of a real run and its date.
- **Deliberate failure:** `None.`, or a described edit with the exact old text and new text, and the first lines of
  the real output of that edit. The failing version is never committed. Paste output without local paths.
- **VERIFY:** what was checked against the docs, the built app or a real run (`Resolved:`), and what is still to be
  checked before filming (`Open:`).

## Code rules

1. Every line is 68 characters or fewer, so the code is readable on screen without scrolling.
2. No `waitForTimeout`, no `.only`, no `page.$`, no `.type(`.
3. Web-first assertions (`await expect(locator).toBeVisible()`), and `getByRole` before other locators.
4. Every API, option and flag is confirmed in `research/01-playwright-docs.md` or on playwright.dev first.
5. Names, roles, labels and test ids come from the real page (an accessibility snapshot or the app's own docs).
6. Tests that need the public internet carry the tag `@external`. They are left out of the default run;
   `npx playwright test --project=external` runs them.
7. The code type-checks and lints (`npm run check`) and passes (`npx playwright test`).

The checker enforces rules 1 and 2, the folder name, and the `notes.md` layout. The rest is on the author.
