# 48.3 Sessions and snapshots

- **Type:** demo
- **Code:** `two-sessions.spec.ts`
- **Playwright:** 1.66.0, `@playwright/cli` pinned at 0.1.26

## What it demonstrates

Two named CLI sessions on Orderly, `-s=admin` and `-s=viewer`, each with its own browser and login; `list`; a
targeted `find` and a shallow `snapshot --depth`; and the surprise that the CLI profile is in memory: after `close`,
the session is logged out, until `state-load` brings back the state saved with `state-save`. `two-sessions.spec.ts`
proves the same two facts as tests: two browser contexts do not share a login, and a saved storage state signs a
fresh context in while a context without it is sent to `/login?next=...`.

## Commands on camera

```sh
npx playwright-cli -s=admin open http://localhost:4100/login --headed
npx playwright-cli -s=admin fill e57 "admin@orderly.test"
npx playwright-cli -s=admin fill e60 orderly123
npx playwright-cli -s=admin click e61
npx playwright-cli -s=viewer open http://localhost:4100/login --headed
npx playwright-cli -s=admin state-save admin-auth.json
npx playwright-cli list
npx playwright-cli -s=viewer goto http://localhost:4100/customers
npx playwright-cli -s=viewer find "Avery Abbot"
npx playwright-cli -s=viewer snapshot --depth=3
npx playwright-cli -s=admin close
npx playwright-cli -s=admin open http://localhost:4100/dashboard
npx playwright-cli -s=admin state-load admin-auth.json
npx playwright-cli show
npx playwright test two-sessions.spec.ts
```

`python3 course/tools/verify-lesson.py` on this folder, 2026-12-12: `2 passed (1.1s)`, `VERIFY PASS` (chromium,
fresh Orderly on port 4100).

Real output on 2026-12-12 (`@playwright/cli` 0.1.26, headless, scratch Orderly on port 4171; the refs `e57`, `e60`,
`e61` come from that run's snapshot of `/login` and must be read again from the live snapshot on camera):

```text
$ npx playwright-cli -s=admin click e61
### Ran Playwright code
await page.getByRole('button', { name: 'Sign in' }).click();
### Page
- Page URL: http://localhost:4171/dashboard
- Page Title: Dashboard · Orderly
$ npx playwright-cli -s=admin state-save admin-auth.json
### Result
- [Storage state](./admin-auth.json)
### Ran Playwright code
await page.context().storageState({ path: './admin-auth.json' });
$ npx playwright-cli list
### Browsers
- admin:
  - status: open
  - browser-type: chrome
  - user-data-dir: <in-memory>
  - headed: false
- viewer:
  - status: open
  - browser-type: chrome
  - user-data-dir: <in-memory>
  - headed: false
$ npx playwright-cli -s=admin close
Browser 'admin' closed
$ npx playwright-cli -s=admin open http://localhost:4171/dashboard
- Page URL: http://localhost:4171/login?next=%2Fdashboard
$ npx playwright-cli -s=admin state-load admin-auth.json
### Result
Storage state restored from admin-auth.json
### Ran Playwright code
await page.context().setStorageState('admin-auth.json');
```

After `state-load`, `goto http://localhost:4171/dashboard` gave `Page Title: Dashboard · Orderly`. `find "Avery
Abbot"` answered `Found 4 matches` with each match under its path from the root; `snapshot --depth=3` printed only
the top of the tree (banner, main, `search "Customer filters"`, `table "Customers"`).

## Deliberate failure

None.

## VERIFY

- Resolved: named sessions, `list`, `state-save`, `state-load`, `find`, `snapshot --depth`, `show` are on
  https://playwright.dev/agent-cli/sessions and https://playwright.dev/agent-cli/snapshots (research/01 section 6);
  the in-memory default shows in the real `list` output (`user-data-dir: <in-memory>`).
- Resolved (outline VERIFY): what 0.1.26 prints: page status, `### Ran Playwright code`, and a link to the snapshot
  file under `.playwright-cli/` (or the snapshot inline for `snapshot`, with revisions `### Snapshot r1`, `r2`).
  `--raw` was not shown; leave it out.
- Resolved: `storageState`, `browser.newContext({ storageState })` are on the Authentication and Isolation guides;
  Orderly's guard sends a signed-out visit to `/login?next=<path>` (app/SPEC.md, and the real run above).
- Open: the `playwright-cli show` dashboard (opens a window). TODO(recording).
- Open: the snapshot file opened in the IDE. TODO(recording).
