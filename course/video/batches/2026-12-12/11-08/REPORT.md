# 11.8 · Screenshots and videos, the basics

## Editing handoff

| Deliverable | Runtime |
| --- | ---: |
| [Part A](part-a.mp4) | 2:53.03 |
| [Eight original coding clips](voice/) | 1:19.64 |
| [Part D](part-d.mp4) | 0:40.43 |
| Total before IDE action and test-run holds | 4:53.11 |

[Transcript](transcript.md) · [Scene plan](plan.md) · [Sources](sources.md) · [Scene stills](stills/) · [Exact capture stretches](real-captures.json)

## What actually ran

The unedited example passed and wrote three nonempty files. A separate run on a copy used the documented alternate table expectation and failed. The full native HTML report played the retained video. A genuine screenshot of the passing report also shows its attached table image. The public dashboard heading reads “Sales report”. Its accessible table name is “Sales by category”. [Passing run](reel/evidence/test-passing.log) · [Failing run](reel/evidence/test-failing.log) · [Playback receipt](reel/evidence/capture-receipt.json)

The video-options API and trace-options API use similar language. The last policy is shown in the video-specific list. The full-scene captures and the printed image files agree with the narration.

The coding narration maps to [screenshots.spec.ts](../../../../lessons/11-08-screenshots-and-videos-the-basics/screenshots.spec.ts). Its SHA-256 digest is `8acebebbd08f17fd81ffac44b9a9c02add4f0dad09fee7147d639847c346c450`. The coding visuals and final join belong to the editor.

## People and tools

The research and capture agent ran the app and tools, checked real UI state and assembled the capture inventory. The words agent checked the outline, lesson source, notes and official pages before writing A, C and D. The voice agent used the approved ElevenLabs worker, followed by the local Keyframes aligner and speech checks. Codex built the two photographic mechanisms, dashcam, all full-window scenes and the closing evidence file. The script agent independently reviewed A1 and A4–A6. The voice agent independently reviewed A2, A3 and D1.

[Visual review](reel/evidence/review-visual.md) · [Voice review](reel/evidence/review-voice.md)

The system-design references played through the AlgoViz site’s own media route on this Mac. The feed page itself required sign-in. Vertical scaling, high availability and achieving high availability were watched for their word-timed object motion. The production used the local Keyframes runtime and Playwright’s documentation. No CourseSmith generation or paid image or video generation was used.

Chrome on macOS supplied the Orderly, HTML report and primary documentation shots. The supplemental end of the policy list was captured in a complete headed Chromium window on a private display hosted on the same Mac.

## Stage times

These clock windows use saved file and service timestamps in New York time on December 12. A stage’s elapsed window can include a later correction. Parallel stages overlap.

| Stage | First recorded output | Last recorded output | Elapsed |
| --- | --- | --- | ---: |
| Sources, spoken script and corrections | 17:06:19 | 17:16:30 | 10:11 |
| Real app, tool and documentation capture | 17:06:58 | 17:24:03 | 17:06 |
| ElevenLabs requests and local alignment | 17:06:46 | 17:16:48 | 10:02 |
| Scene implementation through final render | 17:11:23 | 17:24:59 | 13:36 |
| Mastering, OCR and fresh review | 17:22:27 | 17:25:42 | 3:15 |

## Voice and export

Tej_voice, ElevenLabs `eleven_multilingual_v2`, speed 0.95. The approved course worker submitted **9,067 characters in 24 requests**, including replacement takes. The retained fifteen clips account for 5,350 characters. Those counts are characters sent, not a quoted USD price. The original eight coding MP3s are delivered unchanged. Only the movie mix is resampled to stereo 48 kHz and loudness-normalized. [Voice receipts](reel/evidence/voice/summary.json) · [Speech checks](reel/evidence/voice/speech-cross-check.json)

| Part | Video | Audio | Integrated loudness | True peak |
| --- | --- | --- | ---: | ---: |
| A | H.264 · 1920 × 1080 · 30 fps · 5191 frames | AAC stereo · 48 kHz | -16.03 LUFS | -1.43 dBTP |
| D | H.264 · 1920 × 1080 · 30 fps · 1213 frames | AAC stereo · 48 kHz | -16.11 LUFS | -1.49 dBTP |

The completed MP4s decoded through their final frames. [A voice sync](reel/evidence/voice/final-audio-A.json) · [D voice sync](reel/evidence/voice/final-audio-D.json)

## OCR every two seconds

The review ran Apple Vision on the final 1920 × 1080 frame at 0, 2, 4 seconds and onward. Each reading is checked against the time and image bounds of the original capture. The detailed index lists every code-like string, time, frame and disposition. Native material is shown intact.

| Part | Frames checked | Code-like readings inside real captures | Authored-area candidates |
| --- | ---: | ---: | ---: |
| A | 87 | 406 | 0 |
| D | 21 | 51 | 0 |

[Complete OCR index with per-frame readings](reel/evidence/ocr/index.md) · [A flags](reel/evidence/ocr/A-flags.json) · [D flags](reel/evidence/ocr/D-flags.json). Fresh reviewers also inspected intermediate frames, especially report playback and handwritten or diagrammed labels.

The dedicated Orderly server and the capture browsers were closed. [File checksums](reel/evidence/delivery-hashes.json) · [Server shutdown](reel/evidence/server-closed.json)
