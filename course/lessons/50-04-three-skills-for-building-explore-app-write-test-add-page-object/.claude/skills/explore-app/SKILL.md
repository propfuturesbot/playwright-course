---
name: explore-app
description: Walk one Orderly feature in a browser and write a scenario list. Use when asked to explore a page or feature. Writes scenarios only, never test code.
---

# Explore one feature

1. Name the feature and its page (for example `/tasks`). One
   feature per session.
2. Sign in as the role the feature is for. Use a fresh
   workspace: `POST /api/test/workspaces`.
3. Walk it: the happy path, empty and invalid input, a second
   role, doing it twice, the keyboard alternative.
4. Write `scenarios/<feature>.md` in the format below. Do not
   write any `*.spec.ts` file. That is a hard stop.
5. Report: number of scenarios, probable bugs, and every element
   you could not find by role, label or test id.

## Scenario format

| Field | Example |
|---|---|
| id | TASKS-01 |
| priority | P1, P2 or P3 |
| type | happy, negative, role, keyboard |
| steps | numbered, in the user's words |
| expected | what must be true afterwards |
