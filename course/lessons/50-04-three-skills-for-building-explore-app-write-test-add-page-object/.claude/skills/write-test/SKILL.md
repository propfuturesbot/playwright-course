---
name: write-test
description: Turn one approved scenario into one Playwright test that uses the page objects and fixtures, proved with repeated runs. Use when asked to automate a scenario.
---

# Write a test for one scenario

1. Read the scenario (its id) in `scenarios/`. Only scenarios a
   person approved.
2. Read before writing: `fixtures.ts`, the page objects in
   `pages/`, and the nearest existing test.
3. Lowest layer first. A missing locator goes into the page
   object, not into the test. A missing page object: run
   `/add-page-object` first.
4. Write the test. It imports `test` and `expect` from
   `./fixtures` only. Put the scenario id in the test title.
5. Prove it: `python3 course/tools/verify-lesson.py <folder>`
   until `VERIFY PASS`, then
   `npx playwright test <file> --repeat-each=5`.
6. Report what changed and the real results. Do not commit.
