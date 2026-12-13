# 47.4 The tool groups and `--caps`

- **Type:** demo
- **Code:** `.mcp.json`, `rates-mock.spec.ts`
- **Playwright:** 1.66.0, `@playwright/mcp` pinned at 0.0.87

## What it demonstrates

Only the core tools are on by default; `--caps` opens one drawer at a time. `.mcp.json` turns on `network` and
`storage` only, which is what the task needs: the agent finds the exchange-rates call with
`browser_network_requests`, mocks it with `browser_route`, and could save the login with `browser_storage_state`.
`rates-mock.spec.ts` is the same work written as a test: the widget calls `/api/widgets/rates`, and a mocked answer
is what the widget shows.

## Commands on camera

```sh
npx playwright mcp --help
npx playwright test rates-mock.spec.ts
```

`python3 course/tools/verify-lesson.py` on this folder, 2026-12-12: `2 passed (875ms)`, `VERIFY PASS` (chromium,
fresh Orderly on port 4100).

Real `tools/list` of `@playwright/mcp@0.0.87` on 2026-12-12, per `--caps` value (what each adds to the core):

| `--caps` | Tools it adds |
|---|---|
| none (core, 25 tools) | `browser_close`, `browser_resize`, `browser_console_messages`, `browser_handle_dialog`, `browser_emulate_media`, `browser_evaluate`, `browser_file_upload`, `browser_drop`, `browser_find`, `browser_fill_form`, `browser_press_key`, `browser_type`, `browser_navigate`, `browser_navigate_back`, `browser_network_requests`, `browser_network_request`, `browser_run_code_unsafe`, `browser_take_screenshot`, `browser_snapshot`, `browser_click`, `browser_drag`, `browser_hover`, `browser_select_option`, `browser_tabs`, `browser_wait_for` |
| `network` | `browser_network_state_set`, `browser_route`, `browser_route_list`, `browser_unroute` |
| `storage` | 5 cookie tools, 5 localstorage tools, 5 sessionstorage tools, `browser_storage_state`, `browser_set_storage_state` |
| `testing` | `browser_generate_locator`, `browser_verify_element_visible`, `browser_verify_text_visible`, `browser_verify_list_visible`, `browser_verify_value` |
| `vision` | `browser_mouse_move_xy`, `browser_mouse_click_xy`, `browser_mouse_drag_xy`, `browser_mouse_down`, `browser_mouse_up`, `browser_mouse_wheel` |
| `pdf` | `browser_pdf_save` |
| `devtools` | `browser_resume`, `browser_highlight`, `browser_hide_highlight`, `browser_annotate`, recording, tracing and video tools (13 in all) |
| `config` | `browser_get_config` |

Real calls with `--caps=network,storage` on 2026-12-12 (scratch Orderly on port 4171, signed in as admin):

```text
browser_route {"pattern":"**/api/widgets/rates","status":200,
  "contentType":"application/json","body":"{...\"rates\":{\"EUR\":2}}"}
### Result
Route added for pattern: **/api/widgets/rates
### Ran Playwright code
await page.context().route('**/api/widgets/rates', async route => { /* route handler */ });

browser_navigate /dashboard, then browser_find "USD to":
          - region "Exchange rates" [ref=e87]:
            - heading "Exchange rates" [level=2] [ref=e88]
            - list [ref=e96]:
              - listitem [ref=e97]:
                - generic [ref=e98]: USD to EUR
                - generic [ref=e99]: "2.0000"

browser_network_requests {"filter":"rates"}
9. [GET] http://localhost:4171/api/widgets/rates => [200] OK
```

## Deliberate failure

None.

## VERIFY

- Resolved (outline VERIFY): `npx playwright mcp --help` and `npx @playwright/mcp@0.0.87 --help` both say
  `--caps` "possible values: vision, pdf, devtools", but the server accepts all seven groups from
  https://playwright.dev/mcp/capabilities: each of `network`, `storage`, `testing`, `vision`, `pdf`, `devtools`,
  `config` added the tools in the table above. Show the help line and the real tool lists side by side.
- Resolved: `browser_verify_text_visible` and `browser_generate_locator` are in the `testing` group (real list).
- Resolved: the rates endpoint is `GET /api/widgets/rates` (`app/web/src/api/client.ts`) and its real seed answer
  is `{"base":"USD","asOf":"2026-01-15T09:00:00.000Z","rates":{"EUR":0.92,"GBP":0.79,"JPY":148.5,"INR":83.1}}`.
  The widget is the region "Exchange rates"; each rate is a list item "USD to EUR" with the rate to 4 decimals.
- Resolved: `route.fulfill({ json })` and `page.waitForResponse` are on the Mock APIs and Network guides.
- Open: the live agent session in the client with this config. TODO(recording).
