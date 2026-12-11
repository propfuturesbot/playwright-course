# Pilot brief for Codex: lecture 2.1 with the Keyframes full-visual method, no CourseSmith

You are making ONE lecture video for the Udemy course "Playwright Test Automation: Basics to Mastery" as a pilot.
The question this pilot answers: can Codex, with the Keyframes full-visual skill and local subagents, make a lecture
as good as or better than CourseSmith, without using CourseSmith at all?

## The lecture
Lecture 2.1 "How a browser turns HTML, CSS and JavaScript into a page" (concept lecture, about 6 minutes).
Its full entry (goal, why, real example, analogy, interview questions, sketchboard ideas, 3D scene idea, docs, real on
screen, story beat) is in ~/Documents/playwright-course/outline/part-01-foundations.md under
"#### 2.1". Read it first.

## Read before you start (all of them)
- The `full-visual` skill and everything it tells you to read (taste.md, examples.md and one example reel's plan,
  script and two scenes, builder.md, engine.md, voice.md, workflow.md). Also `full-visual-script` for the words.
- ~/Documents/playwright-course/docs/CODE-ON-SCREEN-RULES.md (binding).
- ~/Documents/playwright-course/course/production/VISUAL-PLAN.md (binding: show the real thing; one story).
- ~/Documents/playwright-course/course/production/THREEJS-PLAN.md (look and palette for 3D scenes).
- ~/Documents/playwright-course/app/SPEC.md (Orderly, the app the course tests).

## What changes from the reel format, for this pilot only
- FRAME: a Udemy lecture is landscape 1920x1080, not a vertical reel. Make this reel landscape by giving it its own
  theme and composition size inside its reel folder (stage, caption band and safe margins re-laid for 16:9; no
  Instagram band). Do not change shared engine files that other reels use; if the engine cannot render a landscape
  reel without changing shared code, copy what you need into the reel folder or stop and say exactly what blocks it.
- LENGTH: about 5 to 6 minutes, not a 60 to 90 second reel. One hook (not five variants) is enough for the pilot.
- MUSIC: a quiet background bed is allowed (the course owner wants one), but keep the voice as the clock.
- CLOSING: the last spoken sentence is exactly "Thanks for watching, and I'll see you in the next one."

## Words
- Facts only from real sources: the MDN pages on the DOM and how browsers render (fetch them), the lecture's Docs
  URLs, and the real Orderly page. Keep a sources list in the reel folder. Nothing from memory.
- The owner's voice rules: sounds like a person explaining to a colleague, contractions, short sentences, every
  transition spoken, the why behind each idea, the analogy from the outline (skeleton, clothes, muscles), and the
  story beat from the outline. No "in this lecture we will".
- Write the transcript, then continue without waiting for approval (the owner asked for an unattended pilot). Put the
  transcript and the hook options in the reel folder.

## Voice
Use the owner's ElevenLabs voice "Tej_voice", voice id HRs5R8FwJBHvsw52nKMv, with eleven_v3 if the local ElevenLabs key
can use it. If it cannot, say so in the report and use the bundle's house voice. Never print or copy any API key.

## The real thing (VISUAL-PLAN.md)
Orderly is in ~/Documents/playwright-course/app. Start it on a free port of your own, for example
`PORT=4500 ORDERLY_DB=:memory: ORDERLY_SEED_DATE=2026-01-15 npm start` in that folder, sign in with the public demo
account admin@orderly.test / orderly123, and use its real /customers page as the subject: capture real screenshots,
and read its real DOM and accessibility tree with Playwright (installed at the repo root) so every element, tag,
attribute and tree you draw matches the real page at its real geometry. Show the server HTML versus the live DOM for
the customers table (the rows arrive later through JavaScript). Stop the server when done. Note: the app's look is
being redesigned right now; structure matters more than styling for this lecture.

## Animation
Build the scenes with the full-visual method (real things redrawn from real screens, numbers that count, state that
changes on the object already on screen). Use Three.js through Remotion (@remotion/three) for the one 3D scene in the
outline entry if the engine has it or can add it inside the reel folder; otherwise build it as 2D and say so.

## Code on screen
ZERO readable code or code-like text in any scene, except real HTML that is copied from the real Orderly page
(server HTML and live DOM excerpts), shown as the real thing, in a code-styled panel, byte-for-byte from what you
captured, short enough to read. No JavaScript or TypeScript on screen in this lecture.

## Work in parallel
Use your subagents: research, words, voice, and one builder plus one reviewer per scene, as the full-visual
workflow describes, running at the same time where they do not depend on each other.

## Limits
- Do not use CourseSmith or any CourseSmith tool. Do not use paid image or video generation unless the full-visual
  method requires it for a real reference, and say what it cost.
- Do not modify anything in ~/Documents/playwright-course except creating
  course/production/pilots/codex-2-1-REPORT.md. Do not commit, push, or touch git anywhere.
- Do not read secrets of other projects. No personal names, emails or local paths in the video.
- If the macOS sandbox blocks Chrome, Remotion or ffmpeg, stop and report exactly what failed; do not work around
  the sandbox.

## Deliverables
1. The rendered lecture: a landscape MP4 at 1920x1080, in workspace/output/playwright-course/ of the Keyframes
   bundle, named 02-01-how-a-browser-builds-a-page.mp4.
2. Stills of every scene, the transcript, the sources list, and the scene plan in the reel folder.
3. ~/Documents/playwright-course/course/production/pilots/codex-2-1-REPORT.md: what you built, the
   final length, how many subagents ran and what each did, wall-clock time per stage, the voice used, every external
   service or paid API you called and its cost, the OCR check result (every 2 seconds, list any code-like text outside
   the HTML panels), what was hard, and an honest comparison of what this method could not do that CourseSmith does.
