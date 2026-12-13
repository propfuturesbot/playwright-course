# 47.1 What Playwright MCP is

- **Type:** demo
- **Code:** `snapshot-cycle.spec.ts`, `course/lessons/_shared/mcp-client.ts`
- **Playwright:** 1.66.0 (`npx playwright mcp`)

Added 2026-12-13 (owner rule: every lecture shows real code and a real run).

## What it demonstrates

What an agent does through Playwright MCP, written as plain calls from a test. `_shared/mcp-client.ts` starts
`npx playwright mcp --headless --isolated --browser=chromium` and talks JSON-RPC over stdin and stdout, as an
agent's client does. The test lists the tools (25), then runs the four-step cycle on Orderly's sign-in page:
`browser_navigate`, `browser_snapshot` (the page as roles, names and refs: heading "Sign in", textbox "Email",
textbox "Password", button "Sign in" [disabled]), `browser_type` into the two textboxes by ref (the server answers
with the Playwright code it ran), and a second `browser_snapshot` in which the button is no longer disabled.

## Commands on camera

```sh
npx playwright test course/lessons/47-01-what-playwright-mcp-is --project=chromium
```

Real result on 2026-12-13 (macOS, Orderly on port 4100):

```text
Running 1 test using 1 worker
25 tools:
browser_close, browser_resize, browser_console_messages, browser_handle_dialog, browser_emulate_media, browser_evaluate, browser_file_upload, browser_drop, browser_find, browser_fill_form, browser_press_key, browser_type, browser_navigate, browser_navigate_back, browser_network_requests, browser_network_request, browser_run_code_unsafe, browser_take_screenshot, browser_snapshot, browser_click, browser_drag, browser_hover, browser_select_option, browser_tabs, browser_wait_for
          - heading "Sign in" [level=1] [ref=e52]
              - textbox "Email" [ref=e57]
              - textbox "Password" [ref=e60]
            - button "Sign in" [disabled] [ref=e61]
await page.getByRole('textbox', { name: 'Email' }).fill('admin@orderly.test');
after typing: - button "Sign in" [ref=e61] [cursor=pointer]
  ✓  1 [chromium] › course/lessons/47-01-what-playwright-mcp-is/snapshot-cycle.spec.ts:6:1 › the four-step cycle on Orderly sign-in (554ms)
  1 passed (1.7s)
```

## Deliberate failure

None.

## VERIFY

- Resolved: `browser_type` takes `target` ("Exact target element reference from the page snapshot, or a unique
  element selector") and `text` (its real input schema, 1.66.0).
- Resolved: in 1.66.0 `browser_navigate` returns the page URL, title and a link to a snapshot file; an explicit
  `browser_snapshot` returns the tree inline (seen in this run).
- Resolved: the `--browser=chromium` flag uses Playwright's bundled Chromium (the default is the Chrome channel).
