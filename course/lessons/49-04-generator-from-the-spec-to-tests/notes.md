# 49.4 Generator: from the spec to tests

- **Type:** demo
- **Code:** `generated/create-a-customer-with-the-required-fields.spec.ts`, `generated/rename-a-customer-with-the-edit-form.spec.ts`, `reshaped/customer-form-page.ts`, `reshaped/fixtures.ts`, `reshaped/customers.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The generator takes the pruned plan from 49.3 and writes one file per scenario, in the shape its definition asks
for: a `// spec:` and `// seed:` header, a `describe` named after the plan group, the scenario name as the test
title, and the plan step as a comment before each action. The two files in `generated/` are that expected shape,
run green against Orderly. Because the seed imports our fixtures, they start signed in on a fresh workspace, but
the locators still sit in the test. `reshaped/` is the same two tests moved into our layers: a
`CustomerFormPage` page object (locators assigned in the constructor), a fixture that provides it, and tests that
only state intent.

## Commands on camera

```sh
npx playwright test course/lessons/49-04-generator-from-the-spec-to-tests/generated
npx playwright test course/lessons/49-04-generator-from-the-spec-to-tests/reshaped
python3 course/tools/verify-lesson.py course/lessons/49-04-generator-from-the-spec-to-tests
```

Real result on 2026-12-12 (Playwright 1.66.0, chromium, fresh Orderly on port 4100): `4 passed (1.8s)`, then the lesson checker and the typecheck: `VERIFY PASS`.

The generator session itself (performing each step live, `generator_write_test`) and the first run of what it
really wrote need a person and an agent; not run here. TODO(recording).

## Deliberate failure

None.

## VERIFY

- Resolved: generated files start with `// spec:` and `// seed:` and carry the plan steps as comments
  (https://playwright.dev/docs/test-agents and the generator definition written by `init-agents` in 49.1: one test
  per file, describe matching the plan group, title matching the scenario, a step comment before each step). The
  two path comments are wrapped onto two lines each here to keep lines at 68 characters; the generator writes
  each on one line.
- Resolved: "Generated tests may include initial errors that can be healed automatically by the healer agent"
  (docs). Narration must not promise what the generated code looks like (outline VERIFY).
- Resolved: page-object locators are assigned in the constructor, as the 1.65 `useDefineForClassFields` change
  requires (release notes, research/01 section 2).
- Open: the files in `generated/` are our expectation of the generator's output, not a recorded output. Replace
  them with what the recorded session writes and show its first run as it happens, pass or fail.
- Open: the reshaped version uses a page object local to this lesson; switch to the framework's page objects and
  fixtures once the framework part exists.

## Lesson spec for the code walk (added 2026-12-13)

Owner rule: every lecture shows real code and a real run. `framework-rules.spec.ts` checks two framework rules on the files: each generated file starts with `// spec: `, has `// seed: ` and numbered step comments; the reshaped test has no `page.goto(`, `.fill(` or `.click(` and acts through `customerForm.submit(`.

Real result on 2026-12-13: `npx playwright test course/lessons/49-04-generator-from-the-spec-to-tests --project=chromium`: `6 passed (826ms)`.
