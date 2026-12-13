---
name: add-page-object
description: Add one page object for one Orderly page, register it as a fixture, and add one test that proves it. Use when a test needs a page that has no page object yet.
---

# Add a page object

1. Open the page and read its accessibility tree. Every locator
   comes from a role, a label or a test id in
   `app/web/TESTIDS.md`.
2. Create `pages/<page>.page.ts`: one class, `readonly` fields,
   every locator assigned in the constructor (not as a field
   initialiser: Playwright 1.65 turned on
   `useDefineForClassFields`). Actions are methods; no
   assertions in the class.
3. Register it in `fixtures.ts` as a fixture with the same name
   in camel case.
4. Add one test that uses the fixture and proves each locator
   resolves.
5. If an element has no role, label or test id: stop, list it in
   the report, and ask. Do not fall back to CSS classes.
6. Prove it as in `/write-test` step 5. Do not commit.
