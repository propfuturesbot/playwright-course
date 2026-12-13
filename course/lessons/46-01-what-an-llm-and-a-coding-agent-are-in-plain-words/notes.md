# 46.1 What an LLM and a coding agent are, in plain words

- **Type:** demo
- **Code:** `read-act-check.spec.ts`
- **Playwright:** 1.66.0

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

The agent's loop (read, act, check) done by hand on the request from the outline, "add a test for the Orderly
customers table". Read: the table's accessibility snapshot (`ariaSnapshot()`), the same kind of text an agent's
browser tool reads back; its first rows show the real names (table "Customers", columns Name, Company, ...,
customer "Avery Abbot"). A plausible name from general knowledge, a table called "Customer list", matches 0 tables
on the real page. Act and check: a test built only from what was read (fresh workspace, sign-in helper, the table
by its real name, column header "Name", row "Avery Abbot"), and the run is the check.

No agent session is shown or claimed: "Customer list" is a plausible guess written for the demo, not model output.

## Commands on camera

```sh
npx playwright test course/lessons/46-01-what-an-llm-and-a-coding-agent-are-in-plain-words --project=chromium --workers=1
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
Running 2 tests using 1 worker
    - row "Select all customers on this page Name Company Email Country Status Tier Created Actions":
    - row "Select Avery Abbot Avery Abbot Bluefern Supply avery.abbot@example.test United States Active Standard Oct 17, 2025 Actions for Avery Abbot":
    - row "Select Avery Calloway Avery Calloway Granite Peak Tools avery.calloway@example.test Germany Active Standard Dec 31, 2025 Actions for Avery Calloway":
"Customer list": 0 tables
  ✓  1 [chromium] › …/read-act-check.spec.ts:13:1 › read: the customers table, as text (180ms)
  ✓  2 [chromium] › …/read-act-check.spec.ts:28:1 › the customers table lists the seeded customers (154ms)
  2 passed (1.1s)
```

## Deliberate failure

None. The wrong guess is shown by its count (0), not by a red test.

## VERIFY

- Resolved: the table's accessible name is its caption "Customers"; the seed's first customer is Avery Abbot
  (`app/server/src/seed.ts`); the list call sorts by name (38.1 notes).
- Open: the real side-by-side session (chat window versus Claude Code) from the outline's "Real on screen" is not
  recorded here.
