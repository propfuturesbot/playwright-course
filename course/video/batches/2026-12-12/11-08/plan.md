# 11.8 · Screenshots and videos, the basics

A code-authored photographic gate compares the real viewport PNG with the full-page PNG. A separate print is the order table. The dashcam sends a failed trip to the keep tray even when the retry passes.

The narration sets the clock. The Keyframes word timeline controls the selection-box captions, visual changes and handoffs. Native browser and tool shots use full-window framing. Every angle in a tool pairing stays intact. The physical illustrations and tactile controls use the course charcoal, teal, blue and pastel palette.

| Part and scene | In | Out | Teaching beat and photographed material |
| --- | ---: | ---: | --- |
| A1 | 0:00.00 | 0:26.20 | A bug report someone can read. Captures include dashboard, dashboard sales. |
| A2 | 0:26.20 | 0:54.50 | The photographic gate. Captures include raw full, raw table, raw window. |
| A3 | 0:54.50 | 1:21.47 | Which dashcam recording survives. Word-cued physical illustration. |
| A4 | 1:21.47 | 1:46.70 | Open the three real files. Captures include element file, full file, report attachment, viewport file. |
| A5 | 1:46.70 | 2:18.73 | Play the failed run. Captures include dashboard sales, report failed, report video. |
| A6 | 2:18.73 | 2:53.03 | Choose a recording policy. Captures include docs screenshots, docs traces, docs video options, docs video options last, docs videos. |
| D1 | 0:00.00 | 0:40.43 | An evidence file for the developer. Captures include docs traces, raw full, raw table, raw window, report video. |

## Coding edit

Place the real IDE recording between Part A and Part D. Match each coding action to its numbered original Tej voice clip. All eight clips are listed in [the narration file](code-narration.json). The [source notes](sources.md) identify the original lesson and the separate demonstration.

## Editable composition

The local reel copies Keyframes Full Visual’s timeline, motion curves, ground and caption component. Its landscape caption width is 1920. Source MP3s remain at their delivered speed. The cut adds short frame-alignment gaps between scenes. The final mix is voice only. Each script is relative to the lecture’s own reel directory.

1. Use the source-verified [script](reel/script.json), [word-aligned timings](reel/timing/) and [shot cues](reel/director.json).
2. Run `python3 scripts/timeline.py` then `node scripts/render.mjs proof` to check the local composition.
3. Run `node scripts/render.mjs render` then `python3 scripts/master.py` for the parts.
4. Run `python3 scripts/sheets.py stills` and `python3 scripts/audit.py` to regenerate the JPEGs and per-timestamp OCR.

See [every real-capture stretch](real-captures.json) for source files, normalized spatial bounds, absolute times in the part and file hashes.
