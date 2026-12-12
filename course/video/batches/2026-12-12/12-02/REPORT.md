# 12.2 · UI mode, panels and watch mode

## Editing handoff

| Deliverable | Runtime |
| --- | ---: |
| [Part A](part-a.mp4) | 2:52.00 |
| [Eight original coding clips](voice/) | 1:23.08 |
| [Part D](part-d.mp4) | 0:39.40 |
| Total before IDE action and test-run holds | 4:54.48 |

[Transcript](transcript.md) · [Scene plan](plan.md) · [Sources](sources.md) · [Scene stills](stills/) · [Exact capture stretches](real-captures.json)

## What actually ran

All four original tests passed. A second isolated working copy supplied the watch demonstration. Saving a locator edit triggered pending, running and passed states. The After snapshot of the Next click still shows page one. The following visibility assertion supplies page two. In the locator picker, the actual suggested control is Rows per page. [Four-test run](reel/evidence/all-four-tests.log) · [Watch receipt](reel/evidence/watch-receipt.json) · [Picker receipt](reel/evidence/picker-receipt.json)

The film shows each of the four distinct filters and reserves page two for the following assertion. The brief’s before-and-after example, locator picker, native panels, watch-one and watch-all states all use actual UI.

The coding narration maps to [customers.spec.ts](../../../../lessons/12-02-ui-mode-panels-and-watch-mode/customers.spec.ts). Its SHA-256 digest is `3721b72bc3fa90fec5c656c41ccdbbfa58d8a73cffdf9a24cdbb68e031783df0`. The coding visuals and final join belong to the editor.

## People and tools

The research and capture agent ran the app and tools, checked real UI state and assembled the capture inventory. The words agent checked the outline, lesson source, notes and official pages before writing A, C and D. The voice agent used the approved ElevenLabs worker, followed by the local Keyframes aligner and speech checks. Codex built the full-window scenes and replay selector. The script agent built the video referee’s desk and independently reviewed A1, A2 and A4–A6. The capture operator and Codex reviewed the referee scene. The voice agent reviewed D1.

[Analogy review](reel/evidence/review-analogy.md) · [Visual review](reel/evidence/review-visual.md) · [Voice review](reel/evidence/review-voice.md)

The system-design references played through the AlgoViz site’s own media route on this Mac. The feed page itself required sign-in. Vertical scaling, high availability and achieving high availability were watched for their word-timed object motion. The production used the local Keyframes runtime and Playwright’s documentation. No CourseSmith generation or paid image or video generation was used.

The primary docs shot used Chrome on macOS. With the desktop locked, the complete tool/browser pairs and watch recording used a private 1920 × 1080 display with the official Playwright Chromium build on the same Mac. The app, runner, snapshot and reruns were live.

## Stage times

These clock windows use saved file and service timestamps in New York time on December 12. A stage’s elapsed window can include a later correction. Parallel stages overlap.

| Stage | First recorded output | Last recorded output | Elapsed |
| --- | --- | --- | ---: |
| Sources, spoken script and corrections | 17:09:13 | 17:26:48 | 17:35 |
| Real app, tool and documentation capture | 17:09:41 | 17:25:45 | 16:04 |
| ElevenLabs requests and local alignment | 17:10:16 | 17:27:06 | 16:49 |
| Scene implementation through final render | 17:11:23 | 17:31:11 | 19:48 |
| Mastering, OCR and fresh review | 17:29:32 | 17:33:57 | 4:25 |

## Voice and export

Tej_voice, ElevenLabs `eleven_multilingual_v2`, speed 0.95. The approved course worker submitted **7,258 characters in 19 requests**, including replacement takes. The retained fifteen clips account for 5,422 characters. Those counts are characters sent, not a quoted USD price. The original eight coding MP3s are delivered unchanged. Only the movie mix is resampled to stereo 48 kHz and loudness-normalized. [Voice receipts](reel/evidence/voice/summary.json) · [Speech checks](reel/evidence/voice/speech-cross-check.json)

| Part | Video | Audio | Integrated loudness | True peak |
| --- | --- | --- | ---: | ---: |
| A | H.264 · 1920 × 1080 · 30 fps · 5160 frames | AAC stereo · 48 kHz | -16.04 LUFS | -1.42 dBTP |
| D | H.264 · 1920 × 1080 · 30 fps · 1182 frames | AAC stereo · 48 kHz | -16.19 LUFS | -1.50 dBTP |

The completed MP4s decoded through their final frames. [A voice sync](reel/evidence/voice/final-audio-A.json) · [D voice sync](reel/evidence/voice/final-audio-D.json)

## OCR every two seconds

The review ran Apple Vision on the final 1920 × 1080 frame at 0, 2, 4 seconds and onward. Each reading is checked against the time and image bounds of the original capture. The detailed index lists every code-like string, time, frame and disposition. Native material is shown intact.

| Part | Frames checked | Code-like readings inside real captures | Authored-area candidates |
| --- | ---: | ---: | ---: |
| A | 86 | 420 | 0 |
| D | 20 | 52 | 0 |

[Complete OCR index with per-frame readings](reel/evidence/ocr/index.md) · [A flags](reel/evidence/ocr/A-flags.json) · [D flags](reel/evidence/ocr/D-flags.json). Fresh reviewers also inspected intermediate frames, especially report playback and handwritten or diagrammed labels.

The dedicated Orderly server and the capture browsers were closed. [File checksums](reel/evidence/delivery-hashes.json) · [Server shutdown](reel/evidence/server-closed.json)
