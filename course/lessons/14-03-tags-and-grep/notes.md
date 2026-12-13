# 14.3 Tags and `--grep`

- **Type:** demo
- **Code:** `tagged.spec.ts`, `tags.config.ts`
- **Playwright:** 1.66.0

## What it demonstrates

Tags on Orderly tests through the details object: `{ tag: '@smoke' }` on the sign-in test, an array
`['@orders', '@regression']` on the order form `test.describe` (every test inside inherits both), and one more
`@smoke` on a single test inside the group. Then the same suite is cut four ways from the command line:
`--grep`, `--grep-invert` (short `-G`), an OR pattern and an AND pattern written with lookaheads. Finally
`tags.config.ts` moves the filters into the config, one `grep` / `grepInvert` per project.

## Commands on camera

```sh
npx playwright test tagged.spec.ts --grep @smoke
npx playwright test tagged.spec.ts --grep-invert @smoke
npx playwright test tagged.spec.ts -G @smoke
npx playwright test tagged.spec.ts --grep "@smoke|@orders"
npx playwright test tagged.spec.ts --grep "(?=.*@orders)(?=.*@smoke)"
npx playwright test -c course/lessons/14-03-tags-and-grep/tags.config.ts
```

Real results on 2026-12-12 (chromium, fresh Orderly each run):

```text
--grep @smoke
  ✓  2 [chromium] › …/tagged.spec.ts:31:3 › order form › the form opens @orders @regression @smoke (133ms)
  ✓  1 [chromium] › …/tagged.spec.ts:4:1 › sign in with the demo admin @smoke (198ms)
  2 passed (936ms)

--grep-invert @smoke
  ✓  1 [chromium] › …/tagged.spec.ts:37:3 › order form › a line adds up @orders @regression (188ms)
  1 passed (873ms)

-G @smoke
  1 passed (840ms)

--grep "@smoke|@orders"
  ✓  3 [chromium] › …/tagged.spec.ts:31:3 › order form › the form opens @orders @regression @smoke (144ms)
  ✓  2 [chromium] › …/tagged.spec.ts:37:3 › order form › a line adds up @orders @regression (187ms)
  ✓  1 [chromium] › …/tagged.spec.ts:4:1 › sign in with the demo admin @smoke (199ms)
  3 passed (925ms)

--grep "(?=.*@orders)(?=.*@smoke)"
  ✓  1 [chromium] › …/tagged.spec.ts:31:3 › order form › the form opens @orders @regression @smoke (118ms)
  1 passed (802ms)

-c …/tags.config.ts
Running 3 tests using 2 workers
  ✓  1 [quick] › …/tagged.spec.ts:4:1 › sign in with the demo admin @smoke (246ms)
  ✓  2 [smoke] › …/tagged.spec.ts:4:1 › sign in with the demo admin @smoke (247ms)
  ✓  3 [smoke] › …/tagged.spec.ts:31:3 › order form › the form opens @orders @regression @smoke (110ms)
  3 passed (1.0s)
```

The list reporter prints the tags after the title, and the describe's tags show on both tests inside it.
The first five commands use the repo config (run here with `--project=chromium`).

## Deliberate failure

"A tag must start with @". Edit `tagged.spec.ts` (do not commit it), then run
`npx playwright test tagged.spec.ts`:

- old text: `  tag: '@smoke',`
- new text: `  tag: 'smoke',`

Real output on 2026-12-12:

```text
Error: Tag must start with '@'

   at course/lessons/14-03-tags-and-grep/tagged.spec.ts:4

  2 | import { signIn } from '../_shared/sign-in';
  3 |
> 4 | test('sign in with the demo admin', {
    | ^
  5 |   tag: 'smoke',
  6 | }, async ({ page }) => {
Error: No tests found.
```

## VERIFY

- Resolved: tags through the details object `{ tag: '@fast' }` or an array, on `test` and `test.describe`;
  "tags must start with `@`"; `--grep`, `--grep-invert`, OR `"@fast|@slow"`, AND with lookaheads
  `"(?=.*@fast)(?=.*@slow)"`; `testConfig.grep`, `testProject.grep` (test-annotations, research/01 lines 316-317).
  `-G` shorthand for `--grep-invert` (release notes, research/01 line 120). `testProject.grepInvert` is in the
  1.66.0 `TestProject` type.
- Resolved: page facts from the running app: textboxes "Email" and "Password", button "Sign in", heading
  "Dashboard"; on /orders/new heading "New order", combobox "Product" with option "Task chair ($189.00)", button
  "Increase", test id `order-total`.
- Resolved: the `-c` config repeats the repo's `webServer` block (explained in 13.5) so it runs on its own.
- Open: PowerShell and Batch need other quoting for the OR pattern (research/01 line 317); not shown.
- Open (recording): the HTML report showing the tags, and the /login and /orders/new pages in the browser.
