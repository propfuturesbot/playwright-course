Work through the lecture queue of my Udemy course "Playwright Test Automation: Basics to Mastery", making each lecture's animated parts in the Keyframes FULL-VISUAL style — the exact engine and look of my AlgoViz system-design reels. Runtime: ~/Documents/keyframes (engine: engine/full-visual; the skill is the manual: ~/Documents/keyframes/.agents/skills/full-visual — read it first, plus full-visual-script and full-visual-customization). Work unattended. Use your subagents in parallel (research, words, voice, a fact-checker, and a builder plus a fresh reviewer for every scene), as the full-visual workflow says.

THE QUEUE
~/Documents/playwright-course/course/video/batches/codex-queue.json lists the lectures in order (num, id, title, type, mode, minutes, outline file, lesson folder). Take them top to bottom. A lecture is finished when course/video/batches/codex/<id>/DONE exists: skip those, so this prompt can be pasted again to continue after a pause. Finish one lecture completely (deliverables, checks, DONE) before starting the next. If one lecture cannot be finished correctly, write course/video/batches/codex/<id>/BLOCKED with the reason and move on.

FOR EVERY LECTURE, read first: its outline entry ("#### <num>" in the outline file), ~/Documents/playwright-course/docs/CODE-ON-SCREEN-RULES.md, course/production/VISUAL-PLAN.md (sections 1, 1b, 2), outline/BRIEF.md, and for mode "code" every file in the lesson folder (the .spec.ts files and notes.md).

mode "code" — the film is A + C + D, joined by Claude Code:
A. Explanation, about 3 minutes, full-visual: the OPENING (below), then the hook on the real app (the outline's story beat), the concept as moving full-visual scenes (real things redrawn from real screens), the outline's analogy, and the outline's "Real on screen" items captured for real in Chrome on this Mac. Ends on a spoken transition into the code, e.g. "Now let's write it."
C. (Claude Code makes it) The lesson's real code in the IDE and the real test run. You write and voice only its narration: code-narration.json with lines c01, c02 … (format: course/video/batches/2026-12-12/12-01/code-narration.json), each line describing the REAL code of the lesson file in order — what it does and why. The last line introduces the run ("Now let's run it.").
D. Summary, about 45 seconds: a "remember" recap of three or four points, then the last spoken sentence exactly: "Thanks for watching, and I'll see you in the next one."

mode "nocode" (concept and interview lectures) — ONE film, part-a.mp4, the outline's length: the OPENING (below), then the hook (story beat), the concept as full-visual scenes, the analogy, the "Real on screen" items captured for real (at least a third of the running time is real capture, never only animation), interview questions answered over real captures when the outline has them, then a "remember" recap of three or four points and the last sentence exactly: "Thanks for watching, and I'll see you in the next one."

NO HALLUCINATION, NO INCORRECT CODE (the most important rules)
1. Every factual sentence you speak or show — what an API does, a flag, an option, a default, a version, a limit, a behaviour — must come from a source you opened in this session: a playwright.dev page (prefer the outline's Docs links), MDN, the output of a command you actually ran (for example `npx playwright <command> --help` in ~/Documents/playwright-course), or what the real Orderly app shows. Write claims.md: one row per claim with the exact spoken words, the source URL or command, and a short quote from it. A claim without a row is cut from the script.
2. Check versions: run `npx playwright --version` in ~/Documents/playwright-course and teach that version. When a docs page and the real CLI disagree (the outline's VERIFY line often names such a case), the real CLI wins, and say so in claims.md.
3. Never invent an API, method, option, flag, file name, error message or output. If you are not sure something exists exactly as named, run it or find it on the docs page; otherwise leave it out.
4. Code narration describes only code that is in the lesson file, line by line, in the file's own order and with its own names. Never describe code that is not there, never "improve" it in words, never claim a result the code does not check. Read the shared helpers it imports (course/lessons/_shared) before describing them.
5. ZERO code or code-like text in anything you DRAW (scenes, diagrams, cards, captions): no braces, arrows, semicolons, method calls, flags or file names. Plain-English labels. Real captures (playwright.dev pages, the Inspector, UI mode, a terminal, a report) are shown exactly as they are — never blur or redraw their code. List every real-capture stretch in real-captures.json.
6. Before DONE, a fresh fact-checker subagent reads transcript.md and code-narration.json against claims.md and the lesson files and lists every sentence it cannot match to a source or to the code. Fix or cut each one, then record the check in REPORT.md.

THE OPENING AND THE CLOSING (owner rule, every lecture)
- The film opens on a title card in the course style (dark radial ground #1D2B36 to #0D1013, Inter, accent #3FC1B0: "LECTURE <num>", the lecture title, "Playwright Test Automation: Basics to Mastery") while the voice welcomes the viewer and says what this lecture covers, in one or two sentences, for example: "Hey everyone, welcome back. In this lecture, we're looking at <the two or three things this lecture really teaches>. Let's get into it." Name only what the lecture actually covers (it is a claim like any other: it goes in claims.md against the outline and the script). Then the hook.
- The very last spoken sentence of every film is exactly: "Thanks for watching, and I'll see you in the next one."
- Avoid words the voice mispronounces: say "Playwright's code generator" rather than "codegen" in narration (the real command may still be shown on real captures).

FRAMING REAL SCREENS (binding)
- Open on the FULL browser window (address bar and whole page). Go easy on zooming: most of the time no zoom; at most one zoom per scene, never closer than 1.8x, 0.8 s moves, holds of at least 2.5 s. A highlight box or soft spotlight is usually better than a zoom.
- Stepping tools (Inspector, UI mode, trace viewer, debugger): the tool and the browser side by side, both fully visible, never cropped.
- Capture full windows at 1920x1080; zooms are camera moves on the capture, never crops.

STYLE TO MATCH
My system-design reels: sources in ~/Documents/keyframes/engine/full-visual/reels/sdc-* and the projects ~/Documents/keyframes/workspace/projects/2026-12-11-full-visual-sdc-*; finished ones at https://www.algoviz.ai/feed?subject=system-design&reel=system-design/vertical-scaling/0 . The approved batch of this course: course/video/batches/2026-12-12/ (11-08, 12-01, 12-02) — match it. Course colours for diagrams and 3D: course/production/THREEJS-PLAN.md.

FORMAT
Landscape 1920x1080 at 30 fps (the reels are vertical; re-lay caption and stage for 16:9 inside each lecture's own reel folder; never change shared engine files). H.264, AAC 48 kHz stereo, about -16 LUFS. One hook; a quiet music bed is fine.

OTHER RULES
- Tone: someone explaining to a colleague at their desk: contractions, short sentences, every transition spoken, the why behind each step. Never mention notes, the outline, the course team or how the video was made.
- Voice: ElevenLabs Tej_voice ONLY through `KEYFRAMES_DIR=~/Documents/keyframes python3 ~/Documents/playwright-course/course/video/worker/tej_voice.py --text-file <line.txt> --out <clip.mp3>`. Plain text, no tags. Use each clip exactly as it comes back: NO tempo change, atempo or slow-down. Never print, copy or log the key.
- No personal names, emails or local paths on screen. The Orderly demo account admin@orderly.test / orderly123 is public test data.
- No CourseSmith and no paid image or video generation.
- In ~/Documents/playwright-course write only inside course/video/batches/codex/<id>/ (reel working folders may also go under ~/Documents/keyframes/workspace/projects/2026-12-12-pw-<id>/). No git commands. Never edit lesson code, the outline, the queue file or shared engine files.
- The real app: cd ~/Documents/playwright-course/app && PORT=4500 ORDERLY_DB=:memory: ORDERLY_SEED_DATE=2026-01-15 npm start (http://localhost:4500/login). Stop it when you stop. Close every browser you open.

DELIVERABLES per lecture, in course/video/batches/codex/<id>/
mode "code": part-a.mp4, part-d.mp4, code-narration.json, voice/c01.mp3 …; mode "nocode": part-a.mp4. Both: real-captures.json, claims.md, stills/ (one per scene), transcript.md, sources.md, plan.md, REPORT.md (lengths, time per stage, ElevenLabs characters used, the fact-check result, and an OCR pass every 2 s listing any code-like text and what you did about it), then the empty file DONE.
After each lecture, print one line: id, lengths, and anything not right. Keep going until the queue is finished or you hit a usage limit; then say where you stopped.
