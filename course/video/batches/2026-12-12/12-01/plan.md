# 12.1 · Codegen in depth, with emulation and auth flags

The recorder and Inspector appear side by side. A microcassette records a spoken draft, a person transcribes it, and the finished test adds its success checks. The recap returns to the recorded Save action and asks what would expose a missing confirmation.

The narration sets the clock. The Keyframes word timeline controls the selection-box captions, visual changes and handoffs. Native browser and tool shots use full-window framing. Every angle in a tool pairing stays intact. The physical illustrations and tactile controls use the course charcoal, teal, blue and pastel palette.

| Part and scene | In | Out | Teaching beat and photographed material |
| --- | ---: | ---: | --- |
| A1 | 0:00.00 | 0:26.73 | What proves the customer was saved. Captures include customer form, recorder saved. |
| A2 | 0:26.73 | 0:56.53 | Read what the recorder saw. Captures include recorder company, recorder name, recorder saved, recorder start. |
| A3 | 0:56.53 | 1:27.17 | Listen back to the draft. Word-cued physical illustration. |
| A4 | 1:27.17 | 1:57.90 | Record an action and a check. Captures include assert text, assert value, assert visibility, recorder company, recorder name, recorder saved, recorder start. |
| A5 | 1:57.90 | 2:29.83 | Record the right environment. Captures include docs color, docs devices example, docs emulation, docs location, docs viewport. |
| A6 | 2:29.83 | 3:02.40 | Reuse a sign in and protect it. Captures include customer form, docs auth, docs http, docs load, terminal result. |
| D1 | 0:00.00 | 0:43.27 | Sign off on the recorded journey. Word-cued physical illustration. |

## Coding edit

Place the real IDE recording between Part A and Part D. Match each coding action to its numbered original Tej voice clip. All eight clips are listed in [the narration file](code-narration.json). The [source notes](sources.md) identify the original lesson and the separate demonstration.

## Editable composition

The local reel copies Keyframes Full Visual’s timeline, motion curves, ground and caption component. Its landscape caption width is 1920. Source MP3s remain at their delivered speed. The cut adds short frame-alignment gaps between scenes. The final mix is voice only. Each script is relative to the lecture’s own reel directory.

1. Use the source-verified [script](reel/script.json), [word-aligned timings](reel/timing/) and [shot cues](reel/director.json).
2. Run `python3 scripts/timeline.py` then `node scripts/render.mjs proof` to check the local composition.
3. Run `node scripts/render.mjs render` then `python3 scripts/master.py` for the parts.
4. Run `python3 scripts/sheets.py stills` and `python3 scripts/audit.py` to regenerate the JPEGs and per-timestamp OCR.

See [every real-capture stretch](real-captures.json) for source files, normalized spatial bounds, absolute times in the part and file hashes.
