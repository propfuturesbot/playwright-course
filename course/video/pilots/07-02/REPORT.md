# Lecture 7.2 · getByRole first, and why

*Playwright Test Automation: Basics to Mastery*

**Editorial verdict.** Codex and the local Keyframes runtime produced a usable lecture pilot. The decisive scenes are the two “Sign in” targets on the real form, the request that resolves to one of them, and the enlarged Chrome properties that prove the match. This is enough evidence to use the same approach for the next Playwright lecture. The comparison is qualitative and uses the supplied reference film. There is no same-script CourseSmith render or blind viewer score.

## Deliverables

| Asset | Runtime | Technical check |
| --- | ---: | --- |
| [part-a.mp4](part-a.mp4) | 3:49.33 | H.264, 1920 × 1080, 30 fps, 6,880 frames. Stereo AAC at 48 kHz, -16.00 LUFS integrated and -4.36 dBTP measured after encoding. |
| [part-d.mp4](part-d.mp4) | 0:41.43 | H.264, 1920 × 1080, 30 fps, 1,243 frames. Stereo AAC at 48 kHz, -16.00 LUFS integrated and -4.12 dBTP measured after encoding. |
| [Ten coding narration clips](voice/) | 1:47.05 combined | One 48 kHz mono MP3 per supplied ID, c01 through c10. |

Part A includes real screen demonstrations from **2:38.03** through the end. The ten supplied voice clips plus both movies add up to **6:17.82** before time spent watching the IDE or the test run. The final course runtime depends on the editor’s Part C.

[Transcript](transcript.md) · [Scene and joining plan](plan.md) · [Primary sources](sources.md) · [One final-frame still per scene](stills/) · [Editable scene code](reel/scenes/)

## Narration

ElevenLabs Tej_voice, voice ID HRs5R8FwJBHvsw52nKMv, model eleven_v3. All approved takes used the same synthesis settings and a common pitch-preserving tempo factor of 0.82. Short additional silences in A and D give the viewer time to answer, inspect the button and read the guide. The mix contains narration only.

The coding clips follow the supplied script. Two trial takes mispronounced getByRole in C02. In the delivered take, two internal pronunciation spaces prompt the same words in the identifier. Local speech recognition then recovered “get get by role.” Independent speech checks also recovered the exact final goodbye. The master’s word positions use alignment on the finished voices, shifted for the deliberate reading pauses. [Voice receipts](reel/evidence/voice-ledger.json) · [Reading pauses](reel/evidence/reading-holds.json)

## Services and cost

| Service or resource | Use | Measured cost for this pilot |
| --- | --- | --- |
| ElevenLabs text to speech | 20 requests, 18 delivered takes and two rejected pronunciation takes | 5,169 provider-reported credits |
| ElevenLabs forced alignment | One request to align the delivered A and D voices | 130 provider-reported credits |
| ElevenLabs subscription endpoint | One read-only balance query. The credential did not have billing-read permission. | No charge reported |
| **ElevenLabs total** | Receipts cover every synthesis attempt and the alignment request | **5,299 credits.** No attributable USD figure was provided. |
| Codex and subagents | Research, script, source code, reviews and tool orchestration | Usage billed according to the owner’s account, if applicable. Per-task dollars and model-token counts were unavailable. |
| Brain MCP on AWS | Required shared-memory lookup and a reusable production note | No per-call charge returned. Account infrastructure costs are outside the available receipts. |
| Public websites and web retrieval | Playwright and MDN for lesson claims. AlgoViz feed check for visual reference. ElevenLabs documentation for voice handling. Square’s register photo for stand geometry only. | No paid asset or generation purchase. Web retrieval has no separate cost figure here. |
| Local production | Orderly, Chrome and DevTools, Playwright, Keyframes, Remotion, FFmpeg, Apple Vision, local speech checks and image processing | On-device compute. Electricity and local license costs were unmetered. |
| CourseSmith and paid image/video generators | Zero requests | 0 CourseSmith tokens and no image/video-generation charge |

## Production and independent review

| Workstream | Contribution | Fresh picture review |
| --- | --- | --- |
| Lead Codex | Landscape composition, adapted Keyframes cues and captioning, A1, A6, A7, scene joining, audio mastering, OCR and handoff | lecture_words reviewed A1, A6 and A7 |
| lecture_words | Researched and wrote A/D narration. Built the A2 architecture cutaway and the A3 role comparison. Also critiqued the plan. | tej_audio reviewed A2 and A3 |
| tej_audio | Synthesized and checked all 18 delivered takes. Built A4’s name printer and A5’s moving checkout. | evidence reviewed A4 and A5 |
| evidence | Sourced and captured the real app, DevTools and locators guide. Built D1’s folding field guide. | lecture_words reviewed D1 |

Every scene had a builder and a different visual reviewer. They inspected sentence-level previews, source-size frames, or moving extracts. Revisions addressed intro framing, a quieter architecture scan, the location of the Find icon, a cropped documentation heading and overlays that crossed native text. [Per-scene reviews](reel/reviews/)

### Time by stage

Approximate wall-clock times on December 10, 2026, Eastern. Parallel work overlaps.

| Stage | Local interval | Approximate elapsed time |
| --- | --- | ---: |
| Brief, primary research, role measurements and style references | 20:11–20:15 | 4 min |
| Script development and factual edit | 20:11–20:15 | 4 min |
| Native browser and documentation capture, masking and empty-form recapture | 20:12–20:23 | 11 min |
| ElevenLabs generation, alignment, mastering and pronunciation correction | 20:12–20:27 | 15 min |
| Film engine, eight scenes and picture revisions | 20:15–20:40 | about 25 min |
| Proof renders and independent visual reviews | 20:20–20:41 | about 22 min |
| Final encodes, loudness, final-source sampling and OCR | 20:27–20:41 | about 15 min |

## OCR and final playback checks

Apple Vision read the 1920 × 1080 output frame at every even second. Part A had **115 samples**, from 0:00 through 3:48. Part D had **21**, from 0:00 through 0:40. Filters flagged programming punctuation, method and file notation, paths, emails and names. Manual review checked every flag against its source frame. An OCR sample can miss a transient frame, so the scene reviewers also inspected intermediate proof frames and the authored labels.

| Part and time | OCR text that triggered review | Visual finding |
| --- | --- | --- |
| D · 0:22.00 | Browse the whole store → | The arrow is the original Orderly navigation icon in a captured screenshot. |
| D · 0:40.00 | admin@orderly.test | The email is the public demo account explicitly authorized in the brief. |

There was no visible authored code, method call, filename or private path in the reviewed frames. The surrounding DOM source is masked in the real Elements panel. The selected native text and the actual computed name and role are legible. The genuine store icon also appears in its instructional close-up. [OCR at every timestamp](reel/evidence/ocr/index.md) · [Part A raw OCR](reel/evidence/ocr/A-full.json) · [Part D raw OCR](reel/evidence/ocr/D-full.json)

The isolated TypeScript composition passed its strict type check. The 30 fps media streams, frame counts, start-to-end audio duration and stereo AAC were checked directly. The final files decoded through their last frames. Motion was also sampled at two frames per second, isolating the teaching stage from captions. The native screen demonstration deliberately gives the viewer time to locate the button and read the evidence. [Part A measurements](reel/evidence/final-A.json) · [Part D measurements](reel/evidence/final-D.json) · [Delivery checksums](reel/evidence/delivery-check.json)

The delivered audio was aligned back to each edited narration waveform. The lowest per-scene waveform correlation was 0.990. [Encoded voice checks](reel/evidence/encoded-sync.json)

Part A had 5 low-change intervals of at least two seconds. Its longest was 4.0 seconds, at 2:38.50–2:42.50. Part D had no low-change interval of two seconds or more. This conservative measure counts changes in the main teaching area, excluding word captions. [Part A motion samples](reel/evidence/ocr/A-motion.json) · [Part D motion samples](reel/evidence/ocr/D-motion.json)

## Comparison with the reference

The vertical-scaling reel packs more moving hardware detail into a portrait frame. This lecture uses the same persistent-object approach across a wider board. Its moving checkout makes the cost of relying on position visible, and the real inspector lets a viewer repeat the check. The supplied MP4 and local Prediction Engine and Tokens and Embeddings projects were reviewed directly. The benchmark feed itself redirected to sign-in. The Keyframes keyboard example informed the camera and target highlights.

The largest production effort was preserving tiny native text while removing code and aligning real actions to speech. A reusable capture rig and the editable scene sources make that work repeatable. This pilot supports replacing CourseSmith for this type of locator explanation. Actual savings per lecture depend on voice credits, editing time and the owner’s Codex plan. The deliverables are local handoff files for the editor’s coding segment.
