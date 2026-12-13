# 47.7 Exploring Orderly with an agent: from a walk to a scenario list

- **Type:** demo
- **Code:** `prompt.md`, `SCENARIO-FORMAT.md`, `order-form-facts.spec.ts`
- **Playwright:** 1.66.0, `@playwright/mcp` pinned at 0.0.87 (config from 47.2)

## What it demonstrates

An agent with Playwright MCP walks Orderly's "New order" form and writes a scenario list, with no test code.
`prompt.md` is the prompt given on camera: walk the form, try it as the viewer, write `scenarios/order-form.md` in
the format of `SCENARIO-FORMAT.md` (id, priority, type, steps, expected), end with a report. A person then prunes
the list. `order-form-facts.spec.ts` checks two facts the scenarios rest on, on the real app: submitting an empty
order shows the error summary "Fix 2 fields before you go on" with links "Customer" and "Product on line 1", and
the server refuses an order from a viewer with 403.

## Commands on camera

```sh
npx playwright test order-form-facts.spec.ts
```

`python3 course/tools/verify-lesson.py` on this folder, 2026-12-12: `2 passed (908ms)`, `VERIFY PASS` (chromium,
fresh Orderly on port 4100).

The agent session itself (prompt, tool calls, the scenario file growing, the closing report) is recorded live.
The scenario list in it is the agent's real output; nothing in this folder pre-writes it.

## Deliberate failure

None.

## VERIFY

- Resolved: the form, read with `browser_snapshot { target: "main" }` through `@playwright/mcp@0.0.87` on
  2026-12-12: `form "Order"` with `combobox "Customer" [required]`, `group "Line items"` › `group "Line 1"` with
  `combobox "Product"` and `spinbutton "Quantity"`, `button "Add line"`, `textbox "Due date"` with
  `button "Open calendar"`, `textbox "Ship after"`, `radiogroup "Priority"` (Low, Normal, High),
  `checkbox "Gift wrap"`, `slider "Discount %"`, `textbox "Note"`, buttons "Place order", "Save draft" and the
  link "Cancel".
- Resolved: the validation messages and the confirm dialog ("Place order?" with Cancel and Place order) are in
  `app/web/src/pages/OrderForm.tsx`; the summary is a `group` named by its heading.
- Resolved: the server checks the body before the role: a viewer's empty `POST /api/orders` answers 422
  (validation), a valid one answers 403 `{"error":{"code":"forbidden","message":"Your role does not allow this
  action."}}` (real curl calls on 2026-12-12). The spec sends a valid body.
- Open (outline VERIFY): the framework part of this course does not exist yet, so the scenario folder and format
  are this lesson's own (`scenarios/order-form.md`, `SCENARIO-FORMAT.md`). Align them when the framework part is
  written.
- Open: the live agent session and the person pruning the list. TODO(recording).
