Make lecture {{NUM}} "{{TITLE}}" of my Udemy course "Playwright Test Automation: Basics to Mastery" with the full-visual skill (Keyframes runtime: this folder, {{BUNDLE}}). This runs on an unattended Linux worker: nobody will answer questions, so work to the end and decide sensibly on your own. Use your subagents in parallel (research, words, voice, and a builder plus a fresh reviewer for every scene), as the full-visual workflow says.

THE LECTURE
Its outline entry is below (from {{OUTLINE_FILE}}). It has the goal, why, real example, analogy, interview questions, sketchboard ideas, docs, real-on-screen and story beat. Target length: {{LENGTH}}.

{{OUTLINE_ENTRY}}

The course rules are in {{REPO}}/docs/CODE-ON-SCREEN-RULES.md (binding), {{REPO}}/course/production/VISUAL-PLAN.md (read sections 1, 1b and 2) and {{REPO}}/outline/BRIEF.md. Read them first.
{{LESSON_BLOCK}}
<!-- IF CODE -->
WHO MAKES WHAT
The film has three parts, joined in this order by the worker's runner after you finish:
A. Explanation, about {{A_MINUTES}} minutes: the hook on the real app (the story beat), the concept drawn the full-visual way (architecture and theory as moving diagrams: real things redrawn from real screens), the analogy from the outline, and the real things from the outline's "Real on screen" line (DevTools on Orderly, the playwright.dev page at the right section) captured for real and used in the film. Part A ends on a spoken transition into the code, for example "Now let's write it."
C. The code segment: the lesson's real code in the IDE, typed and narrated, then the real test run. The worker's tool renders it from YOUR spec; you write its words and its spec and voice it (below). You do not draw code anywhere else.
D. Ending summary, about 45 seconds: a "remember" recap of three or four points, then the last spoken sentence exactly: "Thanks for watching, and I'll see you in the next one."

THE CODE SEGMENT (you write it, the tool draws it)
1. Read the code-walk tool first: {{REPO}}/course/video/tools/codewalk.py (its docstring lists the step kinds), {{REPO}}/course/video/src/scenes/CodeWalk.tsx, and the finished example {{REPO}}/course/video/lectures/07-02-code/spec.json with its narration {{REPO}}/course/video/pilots/07-02/code-narration.json.
2. Write {{OUT}}/code-narration.json in the same format as the 07-02 example: lines c01, c02, ... that narrate the REAL code of the lesson file: what each part does and why, in my tone (below). Every claim about behaviour must be backed by playwright.dev or the real run. No code is retyped anywhere: you describe it in words.
3. Write {{CODE_DIR}}/spec.json in the 07-02 format: "code_from" is the lesson file's path from the repo root ({{CODE_FROM}}), never a copy; "voice": "{{VOICE_REL}}", "narration": "{{NARRATION_REL}}", and the run below under "runs" as "pass". Steps type the file in readable chunks with marks (2 to 6 word notes) on what the narration names, then the run.
4. The run is ALREADY RECORDED from this exact code (do not re-record it): {{RUN_INFO}}
   Framing rules for the run (VISUAL-PLAN.md 1b): a "run" step shows the full browser recording at real size with the terminal below it; give the run steps "zoom" keys that zoom in on the element the narration names at that moment (a rect in recording pixels, with some page around it), hold, and zoom back out to the full browser. Look at frames of run.mp4 (ffmpeg) to pick the times and rects; the per-test start times are in run-index.json. If the narration steps through the test line by line, use "step" steps (IDE and browser side by side, "focus" = the line, "at" = the second in run.mp4 where that line acts).
5. Voice every line: one clip per line, file name = id + .mp3, into {{OUT}}/voice/, the same voice and pace as part A, words exactly as written.
6. Check it renders: cd {{REPO}}/course/video && python3 tools/codewalk.py {{ID}} --render --out {{OUT}}/part-c-proof.mp4 . It must print "check {{ID}}: walk.json code == ..." and finish without errors. Look at frames of the proof (the run steps: full browser, zooms in and back out, nothing cropped) and fix the spec until they are right.
<!-- END CODE -->
<!-- IF NOCODE -->
WHO MAKES WHAT
This lecture has no lesson code, so you make the whole lecture as ONE part, part-a.mp4, about {{LENGTH}}: the hook on the real app (the story beat), the concept drawn the full-visual way (architecture and theory as moving diagrams: real things redrawn from real screens), the analogy from the outline, the real things from the outline's "Real on screen" line captured for real and used in the film (a concept lecture is never only animation: at least a third of its running time is real capture), the interview questions if the outline has them (each answered over a real capture, not text alone), then a "remember" recap of three or four points, and the last spoken sentence exactly: "Thanks for watching, and I'll see you in the next one."
<!-- END NOCODE -->

FRAMING THE BROWSER (VISUAL-PLAN.md 1b, binding)
- Showing a page or an element: start on the FULL browser window (address bar and the whole page), then zoom in on the element being discussed, hold while it is explained, then zoom back out to the full browser. Never open on a cropped fragment of a page.
- A test run: the full browser for the whole run, at its real size, with the terminal visible; no crop.
- Stepping through a test (Inspector, page.pause(), debugger, UI mode, trace viewer): the browser and the IDE side by side, both fully visible.
- GO EASY ON ZOOMING (owner, 2026-12-11: the zooming looked excessive). Most of the time the full browser stays on
  screen with no zoom at all. Zoom only when the element would otherwise be too small to read, at most once per scene
  or code step, never closer than about 1.8x (keep plenty of the page around the element), with slow 0.8 s moves. No
  zoom-in, zoom-out ping-pong, no camera drift on every sentence, no push-ins on drawn scenes for emphasis. A highlight
  box or a soft spotlight on the element is usually better than a zoom.
- Zooms are camera moves on the real capture; the capture itself is never cropped. Capture full windows at 1920x1080 and move the camera in the scene.
- Zoom speed: each move in or out takes about 0.8 s and every hold lasts at least 2.5 s, so the viewer can read what is shown. In the code segment the tool enforces this (ease >= 0.8, hold >= 2.5, at most one zoom per step, at most 1.8x) and, on a fresh run step, the first zoom starts at 1.5 s or later, after the terminal's command line has typed.

THE MACHINE
- Linux (Ubuntu) worker, no Mac tools (no Apple Vision, no macOS say): use tesseract for OCR and whisper.cpp (the Keyframes folder fetches it) for alignment.
- A virtual display is running: DISPLAY={{DISPLAY}} at 1920x1080. Launch headed Chrome (Playwright's Chromium, or google-chrome) on it with --window-size=1920,1080 to capture real windows including DevTools; record with ffmpeg -f x11grab -video_size 1920x1080 -i {{DISPLAY}} or screenshot with ffmpeg -frames:v 1. Close every browser you open.
- Orderly is ALREADY RUNNING at http://localhost:4100 (in-memory database, seed date 2026-01-15). Use it; do not stop it and do not start another copy. The demo account admin@orderly.test / orderly123 is public test data and may appear.
- The ElevenLabs key is in the Keyframes folder's .env.local; {{WORKER}}/tej_voice.py reads it. Never print, copy or log it.
- Codex's sandbox is off on this machine. Network access is available.

THE OPENING AND THE CLOSING (owner rule, every lecture)
- Part A opens on a title card in the course style (dark radial ground #1D2B36 to #0D1013, Inter, accent #3FC1B0: "LECTURE {{NUM}}", "{{TITLE}}", "Playwright Test Automation: Basics to Mastery") while the voice says: "Hey everyone, welcome back. In this lecture, we're <the two or three things this lecture really teaches>. Let's get into it." Name only what the lecture covers. Then the hook.
- The very last spoken sentence of the film is exactly: "Thanks for watching, and I'll see you in the next one."
- Say "Playwright's code generator", not "codegen", in narration (the voice mispronounces it).

NO HALLUCINATION, NO INCORRECT CODE
- Write claims.md: one row per factual sentence with the exact words, the source (a playwright.dev page, MDN, a command you ran such as `npx playwright <command> --help`, or what Orderly shows) and a short quote. A claim without a row is cut. When docs and the real CLI disagree, the CLI wins.
- Never invent an API, option, flag, file name, error message or output. The code narration describes only code in the lesson file, in its order, with its own names; read the shared helpers it imports before describing them.
- Before finishing, a fresh fact-checker subagent checks transcript.md and code-narration.json against claims.md and the lesson file; fix or cut every sentence it cannot match.

SPEED (finish in about 20 minutes of work)
- Capture only what the outline's "Real on screen" line lists; never launch cloud machines or other operating systems.
- One fact-check pass and one visual review. Re-voice or re-capture only when a fact is wrong or text is unreadable, not for polish.
- OCR is the 2-second pass with a short summary in REPORT.md; no per-frame adjudication files.

REFERENCES FOR THE LOOK (open them before planning)
- The full-visual examples in this folder and its taste.md.
- The approved pilot, lecture 7.2: {{REPO}}/course/video/pilots/07-02/ (CODEX-PROMPT.md was its brief, REPORT.md its report). Its scene sources are not in the repo; match its approach: real captures redrawn, the request travelling through a moving architecture, a real DevTools close-up.
- AlgoViz reels: the benchmark is https://www.algoviz.ai/feed?subject=system-design&reel=system-design/vertical-scaling/0 . Match its quality, energy and detail.
- Course look for 3D or diagram scenes: {{REPO}}/course/production/THREEJS-PLAN.md (dark ground #09090b, blue #3d66f2, teal #0d5048, pastel peach, lilac, mint).

FORMAT (only for this lecture's own folder)
- Landscape 1920x1080 at 30 fps, not a vertical reel. Lay out the caption and stage for 16:9 in this lecture's own theme and composition. Do not change shared engine files other reels use; copy what you need into the lecture's folder ({{OUT}}/reel/).
- One hook only. A quiet background music bed under the voice is fine.

RULES (binding)
1. ZERO readable code or code-like text in any DRAWN or GENERATED scene (animations, diagrams, cards, captions): no braces, arrows, semicolons, dollar prompts, method calls or file names drawn by you. Labels are plain English. The lesson's code appears only in the code segment the tool renders. REAL captures are the exception and are shown exactly as they are: a real playwright.dev or MDN page, real DevTools, a real terminal or report keep every code sample, snippet and attribute they show. Never blur, mask, hide or redraw the code on a real documentation page or a real tool screen (blur only sign-ins, account names, emails and keys). Every stretch of a part that shows a real capture goes into real-captures.json (see DELIVERABLES). The worker OCRs the film every 2 seconds, skips the code segment and the stretches in real-captures.json, and fails the film on any other code-like text: braces, semicolons, "=>", "$ ", npx, npm, ".sh", const, await, import, "==", or a word followed by "(". So list every real capture, and only real captures.
2. Facts only from real sources: the playwright.dev pages the outline names (and locators, other-locators, best-practices where relevant), MDN, and what the real Orderly app shows. Keep sources.md. Nothing from memory.
3. Voice and tone: I sound like someone explaining to a colleague at their desk: contractions, short sentences, "here's the thing", every transition spoken ("now let's see it in DevTools"), the why behind each step. The story beat from the outline opens the hook, right after the opening (below). Never mention notes, the outline, the course team or how the video was made.
4. Voice: ElevenLabs "Tej_voice" (voice id HRs5R8FwJBHvsw52nKMv), with exactly the settings of the owner's approved sound. Make EVERY clip of every part (A, D and the code segment) with `python3 {{WORKER}}/tej_voice.py --text-file <line.txt> --out <clip.mp3>`: it calls model eleven_multilingual_v2, output mp3_44100_192, stability 0.6, similarity_boost 0.8, style 0.0, speaker boost on, speed 0.95. Do not call ElevenLabs any other way and do not use the Keyframes voice scripts' own ElevenLabs settings (not eleven_v3). Plain text only: this model takes no emotion tags, so no [tags]. Use each clip exactly as it comes back: NO tempo change, atempo, time-stretch, speed-up or slow-down afterwards (the pilot's 0.82x slow-down is what made it sound wrong). Pacing comes only from the words and from silences placed between clips or sentences. Alignment: align.py times the clips by speech recognition (whisper.cpp). No other voice service. Never print, copy or log the key.
5. No personal names, emails or local paths in the film. The Orderly demo account is fine.
6. Do not use CourseSmith or any CourseSmith tool. No paid image or video generation; if you think one is needed, say why in the report instead.
7. In {{REPO}}, write only inside {{OUT}}/{{CODE_DIR_NOTE}}. Never edit lesson code, the outline, the tools or anything else. No git commands anywhere.
8. Loudness about -16 LUFS, AAC 48 kHz stereo, H.264 1920x1080 30 fps.

DELIVERABLES, all in {{OUT}}/
{{DELIVERABLES}}
- stills/ with one still per scene, transcript.md (every spoken line of every part, in order), sources.md, plan.md.
- real-captures.json: every stretch of your parts that shows a real capture (a real web page, DevTools, a terminal, a report), as a JSON list [{"part": "A" or "D", "start": <seconds in that part>, "end": <seconds>, "what": "Chrome DevTools on Orderly /playground/locators", "url": "http://localhost:4100/playground/locators"}]. Times are in the part's own seconds (part-a.mp4 or part-d.mp4). Write [] if there are none.
- REPORT.md: final lengths, subagents and what each did, time per stage, voice used, every service called and its cost (ElevenLabs characters as reported by tej_voice.py), and an OCR pass every 2 seconds (tesseract) over your parts listing any code-like text and what you did about it.
When everything is written, end with a short final message: the deliverables, their lengths, and anything that is not right.
