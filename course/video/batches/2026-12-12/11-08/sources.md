# Sources for 11.8, Screenshots and videos

Checked December 12, 2026. The source lesson is [screenshots.spec.ts](../../../../lessons/11-08-screenshots-and-videos-the-basics/screenshots.spec.ts) and its [run notes](../../../../lessons/11-08-screenshots-and-videos-the-basics/notes.md). Paths to the original course files are read-only. The run in the animation that expects “Sales by region” is a separate deliberate failure. The original spec expects “Sales by category”.

| Scene or clips | Evidence |
|---|---|
| A1, A2, A4, D1; c02–c05 | Original spec lines 8–33. The dashboard page is captured twice. The separate order page supplies the Line items table. Window and full page can look alike when the document fits the viewport. [Playwright screenshot guide](https://playwright.dev/docs/screenshots) · [Page screenshot options](https://playwright.dev/docs/api/class-page#page-screenshot) |
| A3, D1; c01, c08 | Spec lines 5–6 enable video for the file. A passing run discards its own video, a failed run retains its recording even if a retry passes. [Video options in full](https://playwright.dev/docs/api/class-testoptions#test-options-video) · [Videos guide](https://playwright.dev/docs/videos) |
| A4; c06, c07 | Spec lines 35–38 explicitly check nonzero sizes and attach only the third file. [Test output paths](https://playwright.dev/docs/api/class-testinfo#test-info-output-path) · [Attaching a file](https://playwright.dev/docs/api/class-testinfo#test-info-attach) |
| A5; c08 | Notes lines 22–44 record the successful original test and the separate failure, with the precise expected and actual table names. The batch’s capture receipts identify the real report and video used in Part A. |
| A6, D1 | Video is available after page or context closure. Traces provide the sequence, DOM snapshots, and inspectable actions. [Videos](https://playwright.dev/docs/videos) · [Best practices, debugging on CI](https://playwright.dev/docs/best-practices#debugging-on-ci) |

## Seven modes verified

The short video guide introduces four modes. The API reference and installed Playwright 1.66.0 declarations list seven shared by video and trace. The original lesson uses only the fifth row. These names belong in the editor notes and genuine docs capture, never redrawn on screen.

| Setting | Recording policy |
|---|---|
| `off` | Default. No recording. |
| `on` | Keep every run. |
| `on-first-retry` | Record and keep only the first retry. |
| `on-all-retries` | Record and keep every retry. |
| `retain-on-failure` | Record every run; keep each failed run. |
| `retain-on-first-failure` | Record the initial run only; keep it if it fails. |
| `retain-on-failure-and-retries` | Record every run; keep failed runs and all retries. |

[Video mode reference](https://playwright.dev/docs/api/class-testoptions#test-options-video) · [Trace mode reference](https://playwright.dev/docs/api/class-testoptions#test-options-trace)

The Orderly dashboard renders the visible heading “Sales report” at [Dashboard.tsx line 94](../../../../../app/web/src/pages/Dashboard.tsx#L94) and supplies the accessible table name “Sales by category” through its visually hidden caption at [line 114](../../../../../app/web/src/pages/Dashboard.tsx#L114). The demonstration failure asks for a different accessible table name.
