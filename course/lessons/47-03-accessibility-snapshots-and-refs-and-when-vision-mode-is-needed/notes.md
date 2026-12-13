# 47.3 Accessibility snapshots and refs, and when vision mode is needed

- **Type:** demo
- **Code:** `snapshot-and-canvas.spec.ts`, `vision.mcp.json`
- **Playwright:** 1.66.0, `@playwright/mcp` pinned at 0.0.87

## What it demonstrates

How the agent reads Orderly: `/customers` as a snapshot tree of roles, names and refs, a `browser_find` result,
and the error when a ref from an old snapshot is used after the page changed. Then a canvas, where the tree has a
single node (`img "Drawing canvas"`) and the drawing itself is invisible: `vision.mcp.json` turns on
`--caps=vision` for the coordinate tools. The spec shows the same two facts as a test: the customers row as an aria
snapshot, and a stroke drawn on the canvas by mouse coordinates, which only the counter text reveals.

## Commands on camera

```sh
npx playwright test snapshot-and-canvas.spec.ts
```

`python3 course/tools/verify-lesson.py` on this folder, 2026-12-12: `2 passed (941ms)`, `VERIFY PASS` (chromium,
fresh Orderly on port 4100).

Real tool calls through `@playwright/mcp@0.0.87` over stdio on 2026-12-12 (headless, `--isolated`, signed in with
a storage state, a scratch Orderly on port 4171; the recording uses port 4100):

- `browser_find { text: "Avery Abbot" }` on `/customers` answered `Found 4 matches for "Avery Abbot":` with the path
  from the root, for example `row [ref=e110]` › `rowheader "Avery Abbot" [ref=e113]` ›
  `link "Avery Abbot" [ref=e114] [cursor=pointer]`.
- Then `browser_navigate` to `/orders` and `browser_click { target: "e113" }`:
  `Error: Ref e113 not found in the current page snapshot. Try capturing new snapshot.`
- `browser_snapshot { depth: 6 }` on `/customers` gave refs to rows, cells, `generic` nodes and paragraphs, not only
  to interactive elements.
- On `/playground/mouse` (with `--caps=vision`): `browser_take_screenshot` returned an image;
  `browser_mouse_drag_xy { startX: 150, startY: 1050, endX: 450, endY: 1120 }` (after `browser_resize` to
  1280 x 1400) answered with `page.mouse.move/down/move/up` and the diff
  `- paragraph [ref=e79]: "Strokes: 0, points: 0"` / `+ paragraph [ref=e79]: "Strokes: 1, points: 1"`.
- `browser_snapshot { boxes: true }` gave the canvas as `img "Drawing canvas" [ref=f2e76] [box=99,989,482,202]`.
- Without vision, `tools/list` had 25 tools and none of the `browser_mouse_*_xy` tools; with `--caps=vision` six
  more: `browser_mouse_move_xy`, `browser_mouse_click_xy`, `browser_mouse_drag_xy`, `browser_mouse_down`,
  `browser_mouse_up`, `browser_mouse_wheel`.

## Deliberate failure

None. (The stale-ref error above is a real tool error, shown in the agent session.)

## VERIFY

- Resolved: ref format, `browser_find` parameters, the stale-ref error text and the vision tools match
  https://playwright.dev/mcp/snapshots and https://playwright.dev/mcp/vision-mode (research/01 section 6) and the
  real calls above.
- Resolved (outline VERIFY): on 0.0.87 every node in the tree gets a ref (rows, cells, `generic`, paragraphs), as
  the MCP snapshots page says. The pinned `playwright-cli` 0.1.26 did the same on `/login`.
- Resolved: refs after a navigation sometimes carry a frame prefix even without an iframe (`f2e76`, `f1e113` were
  seen after a second navigation). Say that the prefix is part of the ref, not that it always means an iframe.
- Open: the outline names "the canvas chart in the visual gallery". Orderly has no visual gallery and no chart;
  the only canvas is the drawing canvas on `/playground/mouse`, used here. Owner to accept the swap.
- Open: the live agent sessions (snapshot mode on `/customers`, vision mode on the canvas) with a vision-capable
  model. TODO(recording).
