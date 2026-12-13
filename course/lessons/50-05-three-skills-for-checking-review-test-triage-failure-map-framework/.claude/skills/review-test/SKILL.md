---
name: review-test
description: Review a changed or new Playwright test and report findings with file and line. Use when asked to review a test or a diff. Read-only, never edits.
allowed-tools: Read Grep Bash(npm run check) Bash(python3 course/tools/verify-lesson.py *)
---

# Review a test

1. Machine checks first: `npm run check`, then
   `python3 course/tools/verify-lesson.py <folder>`. Paste the
   real verdict lines. A red check is the first finding.
2. Read the test and every page object and fixture it uses.
3. Ask what a machine cannot:
   - Could this pass when the feature is broken?
   - Does each assertion check behaviour, or only that a page
     appeared?
   - Is anything true by accident (seed data, timing)?
   - Did it duplicate a helper that already exists?
4. Write each finding as `file:line`, what is wrong, why it
   matters, and the smallest change that fixes it.
5. Do not edit any file. A person decides what to change.
