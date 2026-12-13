# 48.2 Installing the CLI and its skills

- **Type:** demo
- **Code:** `first-snapshot.spec.ts`
- **Playwright:** 1.66.0, `@playwright/cli` pinned at 0.1.26

## What it demonstrates

Installing `playwright-cli` as a dev dependency, initialising the workspace, and installing the skill into the
project so the agent learns the commands from a file. Then Orderly opened from the CLI and the first snapshot.
`first-snapshot.spec.ts` checks the part of that snapshot the agent needs on `/login`: the heading, the two
textboxes and the disabled "Sign in" button.

## Commands on camera

```sh
npm install -D @playwright/cli@0.1.26
npx playwright cli --help
npx playwright-cli install
npx playwright-cli install --skills
npx playwright-cli install --skills=agents
npx playwright-cli open http://localhost:4100/login --headed
npx playwright-cli snapshot
npx playwright test first-snapshot.spec.ts
```

`python3 course/tools/verify-lesson.py` on this folder, 2026-12-12: `1 passed (866ms)`, `VERIFY PASS` (chromium,
fresh Orderly on port 4100).

Real output on 2026-12-12, in an empty scratch project (macOS, Node v22.23.5, headless, Orderly on scratch port
4171; the recording uses `--headed` and port 4100):

```text
$ npx playwright-cli --version
0.1.26
$ npx playwright-cli install
✅ Workspace initialized at `<project>`.
✅ Found chrome, will use it as the default browser.
$ npx playwright-cli install --skills
✅ Workspace initialized at `<project>`.
✅ Skill installed to `.claude/skills/playwright-cli`.
✅ Found chrome, will use it as the default browser.
$ npx playwright-cli install --skills=agents
...
✅ Skill installed to `.agents/skills/playwright-cli`.
$ npx playwright-cli open http://localhost:4171/login
### Browser `default` opened with pid 35033.
### Ran Playwright code
await page.goto('http://localhost:4171/login');
### Page
- Page URL: http://localhost:4171/login
- Page Title: Sign in · Orderly
### Snapshot r1
- [Snapshot](.playwright-cli/page-2026-12-12T23-25-24-526Z.yml)
```

`snapshot` then printed the tree inline, including `heading "Sign in" [level=1] [ref=e52]`,
`textbox "Email" [ref=e57]`, `textbox "Password" [ref=e60]` and `button "Sign in" [disabled] [ref=e61]`.

The skill folder `.claude/skills/playwright-cli/` holds `SKILL.md` (frontmatter `name: playwright-cli`, a
`description`, and `allowed-tools: Bash(playwright-cli:*) Bash(npx playwright:*) Bash(npx --no-install
playwright:*)`) and `references/`: `test-generation.md`, `element-attributes.md`, `video-recording.md`,
`playwright-tests.md`, `running-code.md`, `storage-state.md`, `tracing.md`, `pr-attachments.md`,
`request-mocking.md`, `session-management.md`.

## Deliberate failure

None.

## VERIFY

- Resolved: `npm install -D @playwright/cli@latest`, `install`, `install --skills`, `--skills=agents` are on
  https://playwright.dev/agent-cli/installation and https://playwright.dev/agent-cli/skills (research/01 section
  6). `@playwright/cli` latest on npm on 2026-12-12 is 0.1.26; it is pinned on camera.
- Resolved: `npx playwright cli --help` runs on Playwright 1.66.0 without installing anything (bundled) and lists
  the same command groups; it names its skill at `node_modules/playwright-core/lib/tools/skills/playwright-cli/
  SKILL.md`.
- Resolved: `install` created the `.playwright` folder. In the scratch project (not a git repository, no
  `.gitignore`) no `.gitignore` entry was written; check what it does in the course repo on camera.
- Open (outline VERIFY): `npx playwright init-skills --loop=claude|agents` is only in the 1.66.0 `--help`; not shown
  until the docs describe it.
- Open: the headed run and the agent picking the skill. TODO(recording).
