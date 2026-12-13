# The prompt, word for word, for both sessions

Add a test that a viewer cannot delete a customer.

Session A: a branch without `AGENTS.md`, `CLAUDE.md` and
`.claude/skills/`. Session B: the full repo. Same agent, same
model, a fresh session each time, nothing else typed.

Afterwards, on both branches:

1. `npm run check`
2. `python3 course/tools/verify-lesson.py <the new test's folder>`
3. Compare the diffs: where the locators went, where the data
   came from, any fixed waits, what the assertions prove.
