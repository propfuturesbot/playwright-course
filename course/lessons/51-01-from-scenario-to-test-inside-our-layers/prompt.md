# Prompt given on camera

Automate scenario ORD-01 from `scenario.md`.

Read these two files first, and nothing else unless you must:
- `fixtures.ts` (the fixtures every test imports)
- `../12-01-codegen-in-depth-with-emulation-and-auth-flags/create-customer.spec.ts`
  (the nearest existing test)

Rules:
- Import `test` and `expect` from `./fixtures`, never from
  `@playwright/test`.
- Locators go in `pages/order-form.page.ts`, not in the test.
- Check the audit log through the `api` fixture, not the UI.
- No fixed waits. Web-first assertions.
- When done, run the test five times:
  `npx playwright test course/lessons/51-01-from-scenario-to-test-inside-our-layers --project=chromium --repeat-each=5`
  and report the result. Do not commit.
