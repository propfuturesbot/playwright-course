# 49.3 Planner: from a request to a spec

- **Type:** demo
- **Code:** `planner-draft.md`, `specs/customers.md`, `plan-check.spec.ts`
- **Playwright:** 1.66.0

## What it demonstrates

The request is "Generate a plan for creating and editing a customer", with the seed from 49.2. `planner-draft.md`
is the expected plan in the format the docs show (overview, numbered groups with a `**Seed:**` line, numbered
scenarios with steps and expected results). A person then deletes two weak scenarios: 1.5 (Cancel goes back to
the list) and 2.3 (the page title follows the name). `specs/customers.md` is the pruned plan that goes to the
generator. `plan-check.spec.ts` proves, before any code is generated, that every expected result left in the plan
is true on Orderly today, so the plan is not promising things the app does not do.

## Commands on camera

```sh
python3 course/tools/verify-lesson.py course/lessons/49-03-planner-from-a-request-to-a-spec
```

Real result on 2026-12-12 (Playwright 1.66.0, chromium, fresh Orderly on port 4100): `5 passed (1.3s)`, then the lesson checker and the typecheck: `VERIFY PASS`.

The planner session itself (agent panel, its browser on `/customers`, `planner_save_plan`) needs a person and an
agent subscription; it was not run here. TODO(recording).

## Deliberate failure

None.

## VERIFY

- Resolved: plan layout (`# <App> - <Area> Test Plan`, `## Application Overview`, `## Test Scenarios`,
  `### 1. <Group>`, `**Seed:**`, `#### 1.1 <Scenario>`, `**Steps:**`, `**Expected Results:**`) and the save
  location `specs/` from https://playwright.dev/docs/test-agents (research/01 section 6). The generated planner
  definition (49.1) saves through `planner_save_plan` and asks for happy paths, edge cases and negative cases.
- Resolved: every label and message comes from the running app and its source: headings "New customer",
  "Customers"; fields "Name", "Email"; button "Save"; link "Edit"; button "Quick edit"; dialog "Edit customer";
  messages "Name is required.", "Email is required.", "Enter a valid email address.", "A customer with this email
  already exists."; toast "Customer saved"; seeded customer `cus_001` "Avery Abbot", `avery.abbot@example.test`.
- Open (outline VERIFY): the docs show prompts only as screenshots, so the exact request wording and the real
  plan come from the recorded session. Narration must follow the real plan; `planner-draft.md` is what we expect,
  not what the agent wrote. Replace it with the real saved plan after recording, then re-run `plan-check.spec.ts`.
