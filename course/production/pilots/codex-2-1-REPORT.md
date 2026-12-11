# Lecture 2.1 pilot report

**Stopped at Chrome launch, December 10, 2026.** Orderly started successfully. Chrome aborted before Playwright could open a page. The brief requires production to stop at a macOS sandbox block. There is no final MP4 or running time.

## Capture failure

Orderly served its existing web build on the IPv4 loopback interface, port 4500, using an in-memory database and the January 15, 2026 seed date. The course repository's Playwright installation launched Google Chrome headlessly with `chromiumSandbox: true`.

Playwright returned `browserType.launch: Target page, context or browser has been closed`. The matching macOS crash report, `Google Chrome-2026-12-10-195818.ips`, records PID 16718 starting at 19:58:16.8435 EST and crashing at 19:58:16.9184. The main thread called `abort()` from `___RegisterApplication_block_invoke` through `_RegisterApplication` and `TransformProcessType`. macOS recorded `EXC_CRASH (SIGABRT)`, signal 6. Playwright also recorded `kill EPERM` during cleanup. The diagnostic identifies the failing call and leaves the specific denied registration operation unspecified.

The browser never reached sign-in. There is no captured server response, live DOM, accessibility tree, Network trace or screenshot of the customers table. Orderly received an interrupt, exited with status 0, and its port was checked for a remaining listener.

## Work saved

The reel folder contains a [proposed opening hook](../../../../keyframes-bundle-v2-0.2.11/engine/full-visual/reels/orderly-browser-page/hooks.md), [documentation evidence](../../../../keyframes-bundle-v2-0.2.11/engine/full-visual/reels/orderly-browser-page/facts.md) and the [sources list](../../../../keyframes-bundle-v2-0.2.11/engine/full-visual/reels/orderly-browser-page/sources.md). The hook follows a clickable customer row back to the original HTML. It remains a proposal pending a live observation of that row.

| Stage | Wall-clock evidence (EST) | Result |
| --- | --- | --- |
| Brief, source reading and parallel preflight | First recorded checkpoint 19:57:18 to Chrome launch 19:58:16, about 58 seconds | Read the lecture entry, course rules and Keyframes references. Research, words and voice ran concurrently. |
| Start Orderly | About 0.65 seconds to first server output | App listening on port 4500. |
| Launch Chrome | 0.075 seconds from launch to crash, 0.15 seconds for the Playwright command | Stopped at browser startup. |
| Finish parallel work and shut down | 19:58:17–19:58:31, about 14 seconds | Research and hook files saved. Server stopped. |
| Transcript, scene plan, builders, reviewers, stills, voice, 3D, render and OCR | No production time after the stop | Stages did not run. |

The first timestamp is a checkpoint rather than a process start time. The overlapping rows cannot be summed. Individual subagent timers were unavailable.

## Team, voice and services

Three subagents ran. Research checked six MDN and Playwright pages and saved the source list and claim table. Words reviewed the examples and Orderly customer-page source and drafted one hook. Voice inspected the bundle's narration and alignment workflow and its credential availability. The lead ran Orderly and Playwright, checked the crash diagnostic and verified shutdown. Scene builders and fresh reviewers ran zero times because capture failed before the scene plan.

**Voice used:** none. The bundle's ElevenLabs environment variable and local key file were unavailable. Both the requested Tej_voice and the house fallback, Snap, use ElevenLabs. Neither voice was requested, so account access to `eleven_v3` was untested.

| Service | Use and attributable cost |
| --- | --- |
| MDN and Playwright documentation via web retrieval | Five batched retrieval or lookup calls across the lead and research agent. Six distinct public documentation pages. The documentation was free to access. The tool exposed no separate billing amount. |
| Brain memory connector | Recall attempts were canceled at the connector's approval gate. No memory result or billing information was returned. |
| Codex orchestration | One lead and three local-workspace subagents. Model and tool billing was not exposed. |
| ElevenLabs, CourseSmith, paid image or video generation | Zero calls and $0 in charges from these providers. |

## Checks and comparison

**OCR every two seconds:** not run. Zero frames existed to sample. Code-like text outside the HTML panels is unassessed. The HTML byte comparison, privacy check, scene still review, render checks and audio checks also have no result.

The hard dependency was the real browser session. Reading the React source can identify a useful row or header, but it cannot establish the running page's geometry, accessible names or request timing. Those observations were necessary to build and check the lecture.

The course plan assigns animated explanations and sketchboards to CourseSmith. This pilot reached neither a rendered explanation nor a reviewable film. It establishes a local capture failure. It leaves relative picture quality, narration, timing, production cost and the ability to match CourseSmith unresolved.
