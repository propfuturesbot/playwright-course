# 12.1 · Codegen in depth, with emulation and auth flags

## Editing handoff

| Deliverable | Runtime |
| --- | ---: |
| [Part A](part-a.mp4) | 3:02.40 |
| [Eight original coding clips](voice/) | 1:14.86 |
| [Part D](part-d.mp4) | 0:43.27 |
| Total before IDE action and test-run holds | 5:00.53 |

[Transcript](transcript.md) · [Scene plan](plan.md) · [Sources](sources.md) · [Scene stills](stills/) · [Exact capture stretches](real-captures.json)

## What actually ran

The real Inspector generated the form actions and the toolbar checks. The recorded draft uses neutral training data and the permitted public demo email. The coding voice describes the separately authored course test, which uses its own fixture data. That test passed. Genuine docs views of the authentication workflow replace an example that showed a contributor name and an illustrative filesystem path. [Captured Inspector steps](reel/evidence/recorded-steps.txt) · [Real terminal run](reel/evidence/terminal/player/run.cast)

The auth and emulation documentation, genuine Inspector output, and original edited spec play different teaching roles. The transcript labels each. The conditional paper check turns empty when the confirmation is missing.

The coding narration maps to [create-customer.spec.ts](../../../../lessons/12-01-codegen-in-depth-with-emulation-and-auth-flags/create-customer.spec.ts). Its SHA-256 digest is `df14111aaafac3a67ba98883175488858484f62cd4e902043465ba4f6dcca303`. The coding visuals and final join belong to the editor.

## People and tools

The research and capture agent ran the app and tools, checked real UI state and assembled the capture inventory. The words agent checked the outline, lesson source, notes and official pages before writing A, C and D. The voice agent used the approved ElevenLabs worker, followed by the local Keyframes aligner and speech checks. Codex built the full-window scenes and the recap press. The script agent built the dictation mechanism and independently reviewed A1, A2 and A4–A6. The capture operator and Codex reviewed the dictation scene. The voice agent reviewed D1.

[Analogy review](reel/evidence/review-analogy.md) · [Visual review](reel/evidence/review-visual.md) · [Voice review](reel/evidence/review-voice.md)

The system-design references played through the AlgoViz site’s own media route on this Mac. The feed page itself required sign-in. Vertical scaling, high availability and achieving high availability were watched for their word-timed object motion. The production used the local Keyframes runtime and Playwright’s documentation. No CourseSmith generation or paid image or video generation was used.

Chrome on macOS supplied the original form, real Inspector pairs and primary documentation. Supplemental official sections used headed Chromium on a private display on the same Mac after the desktop locked. The terminal presents a recording of the actual run.

## Stage times

These clock windows use saved file and service timestamps in New York time on December 12. A stage’s elapsed window can include a later correction. Parallel stages overlap.

| Stage | First recorded output | Last recorded output | Elapsed |
| --- | --- | --- | ---: |
| Sources, spoken script and corrections | 17:07:39 | 17:30:59 | 23:19 |
| Real app, tool and documentation capture | 17:09:38 | 17:21:28 | 11:50 |
| ElevenLabs requests and local alignment | 17:09:34 | 17:31:11 | 21:37 |
| Scene implementation through final render | 17:11:23 | 17:33:21 | 21:58 |
| Mastering, OCR and fresh review | 17:25:17 | 17:34:12 | 8:55 |

## Voice and export

Tej_voice, ElevenLabs `eleven_multilingual_v2`, speed 0.95. The approved course worker submitted **6,547 characters in 18 requests**, including replacement takes. The retained fifteen clips account for 5,318 characters. Those counts are characters sent, not a quoted USD price. The original eight coding MP3s are delivered unchanged. Only the movie mix is resampled to stereo 48 kHz and loudness-normalized. [Voice receipts](reel/evidence/voice/summary.json) · [Speech checks](reel/evidence/voice/speech-cross-check.json)

| Part | Video | Audio | Integrated loudness | True peak |
| --- | --- | --- | ---: | ---: |
| A | H.264 · 1920 × 1080 · 30 fps · 5472 frames | AAC stereo · 48 kHz | -16.06 LUFS | -1.35 dBTP |
| D | H.264 · 1920 × 1080 · 30 fps · 1298 frames | AAC stereo · 48 kHz | -16.12 LUFS | -1.44 dBTP |

The completed MP4s decoded through their final frames. [A voice sync](reel/evidence/voice/final-audio-A.json) · [D voice sync](reel/evidence/voice/final-audio-D.json)

## OCR every two seconds

The review ran Apple Vision on the final 1920 × 1080 frame at 0, 2, 4 seconds and onward. Each reading is checked against the time and image bounds of the original capture. The detailed index lists every code-like string, time, frame and disposition. Native material is shown intact.

| Part | Frames checked | Code-like readings inside real captures | Authored-area candidates |
| --- | ---: | ---: | ---: |
| A | 92 | 1094 | 0 |
| D | 22 | 0 | 0 |

[Complete OCR index with per-frame readings](reel/evidence/ocr/index.md) · [A flags](reel/evidence/ocr/A-flags.json) · [D flags](reel/evidence/ocr/D-flags.json). Fresh reviewers also inspected intermediate frames, especially report playback and handwritten or diagrammed labels.

The dedicated Orderly server and the capture browsers were closed. [File checksums](reel/evidence/delivery-hashes.json) · [Server shutdown](reel/evidence/server-closed.json)
