# 47.5 Profiles: persistent, `--isolated`, storage state, extension

- **Type:** demo
- **Code:** `save-mcp-auth.spec.ts`, `mcp/admin.mcp.json`, `mcp/viewer.mcp.json`, `mcp/extension.mcp.json`
- **Playwright:** 1.66.0, `@playwright/mcp` pinned at 0.0.87

## What it demonstrates

Choosing a profile mode per task. The default persistent profile can be held by one browser only, so a second agent
on the same profile fails at its first tool call. Two agents that explore Orderly at once, as admin and as viewer,
each run `--isolated` with their own `--storage-state` file (`mcp/admin.mcp.json`, `mcp/viewer.mcp.json`).
`save-mcp-auth.spec.ts` writes those two files (`playwright/.auth/mcp-admin.json`, `mcp-viewer.json`, ignored by
git) after checking the Account menu shows the right role. `mcp/extension.mcp.json` is the `--extension` mode, for
logins you cannot script (SSO, 2FA).

## Commands on camera

```sh
npm run app                       # Orderly on 4100 with its database file
npx playwright test save-mcp-auth.spec.ts
```

`python3 course/tools/verify-lesson.py` on this folder, 2026-12-12: `2 passed (898ms)`, `VERIFY PASS` (chromium,
fresh Orderly on port 4100).

Start Orderly with `npm run app` before the spec when recording: the spec then reuses that server
(`reuseExistingServer` is on outside CI), so the saved sessions stay valid for the agents. Against the test run's
own in-memory Orderly they vanish when the run ends.

Real runs of `@playwright/mcp@0.0.87` on 2026-12-12 (headless, scratch Orderly on port 4171):

- Two servers with the default persistent profile, started from the same folder; the first navigated and waited,
  the second's first `browser_navigate` answered:
  `Error: Browser is already in use for ~/Library/Caches/ms-playwright-mcp/mcp-chrome-5d867fa, use --isolated to
  run multiple instances of the same browser`
- Two servers with `--isolated` and one storage state file each (admin, viewer), started together: both opened
  `/customers` signed in (`heading "Customers"`).

## Deliberate failure

None. The profile clash above is a real error from the server, shown in the session.

## VERIFY

- Resolved (outline VERIFY): the profile folder on macOS is `~/Library/Caches/ms-playwright-mcp/` (seen in the real
  error above), as https://playwright.dev/mcp/configuration/user-profile says, not `ms-playwright/`.
- Resolved: `--isolated` ("keep the browser profile in memory, do not save it to disk"), `--storage-state` ("path to
  the storage state file for isolated sessions") and `--extension` ("Connect to a running browser instance
  (Edge/Chrome only). Requires the "Playwright Extension" to be installed.") are copied from the 0.0.87 `--help`.
- Resolved: `--idle-timeout`: "Defaults to one hour for headless browsers, never for headed ones, 0 disables"
  (0.0.87 `--help`); docs/getting-started-mcp: with `--isolated`, in-memory cookies and storage are lost on that
  idle close (interview question 3).
- Resolved: the Account menu shows `Role: <role>` (`app/web/src/components/Shell.tsx`).
- Resolved: the viewer sees the same customers page as the admin (the "New customer" link included); the server
  refuses a viewer's writes with 403 (see 47.7). Say "explores as viewer", not "sees fewer buttons".
- Open: the `--extension` session needs the Playwright Extension installed in Chrome or Edge on the recording
  machine. TODO(recording).
- Open: the two headed agent sessions side by side, and the clash, recorded live. TODO(recording).
