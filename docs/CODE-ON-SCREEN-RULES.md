# Rules for code on screen

Given by the course owner on 2026-12-10, from the Mobilewright course. These bind every phase of this course:
scripts, CourseSmith scenes, IDE segments, recording, rendering and upload.

## A. Never do

1. Never let an AI-generated scene (stick figure, whiteboard/sketchboard, motion graphic, card, terminal panel) show
   readable code, commands, file contents, stack traces or error text. Zero code-like text, including "function ()",
   "{ }", "$ ..." and half-legible scribbles.
2. Never ask the image AI to "show the code", "show a terminal", "show an editor" or "show a test". It will invent it.
3. Never draw laptops, monitors or terminals with content on them. Screens are blank or show one icon.
4. Never write code in a script, slide or caption from memory. No API call, option, CLI flag or config key goes on
   screen unless it was copied from a file that runs.
5. Never show code from another framework or language (Selenium, Cypress, Jest describe/it, Python) unless the lecture
   is an explicit comparison, and then it comes from a real, runnable file too.
6. Never show a command, script name or file path that doesn't exist in the repo.
7. Never show fake output: invented test results, error messages, stack traces, CI logs, dashboards or report
   screenshots. Output comes from a real run.
8. Never retype or paraphrase code for the video. No trimming that changes meaning, no "simplified" versions that
   wouldn't compile.
9. Never edit a lesson's code after its video is rendered without re-rendering that video.
10. Never upload a film that hasn't passed the scan in section C.
11. Never bulk-produce before the first 3 films have been watched end to end by eye.
12. Never trust "fixed" or "joined" reports without checking file timestamps and hashes; stale cached encodes get
    re-uploaded otherwise.

## B. Where on-screen code must come from

1. One source of truth: the course GitHub repo. Every snippet shown is a file in the repo
   (e.g. `course/lessons/<id>/...`), referenced by path in the lecture spec (`code_from`).
2. The IDE segment is rendered from that file by the tool, byte for byte. Humans and AI never type code into the
   video pipeline.
3. Every lesson file must type-check (`tsc --noEmit` covers `course/lessons`) and lint in CI. Framework and test code
   must also run green in CI on real browsers.
4. Terminal output, reports, traces and CI pages shown in a lecture are captured from a real run of that exact code
   (screen recording or screenshot), with the run ID logged in `docs/VERIFIED.md`.
5. Narration claims about behaviour ("this retries 3 times", "this times out at 30 s") must be backed by the official
   docs or a logged real run. If it isn't verified, it isn't said.
6. An honest failure is shown as a real failure (real red run), never staged.
7. The render saves the exact code it drew (`walk.json`). A check compares that to the repo file for every lecture;
   any difference blocks upload.

## C. Checks before any upload

1. OCR every film, one frame every 2 seconds, and flag ANY code-like text outside IDE segments:
   `()`, `{}`, `=>`, `;`, `$`, `npx`/`npm`, `.sh`, `const`/`await`/`import`, `==`.
2. Every flagged line is either (a) narration caption prose or (b) removed. There is no "it's roughly right" category
   for generated scenes.
3. Compare on-screen IDE code to the repo for all lectures (B7).
4. Run type-check and the test suite on the commit the videos were rendered from.
5. Run the full scan again on the final uploaded set before submitting.

## D. How to brief generated scenes

1. Every scene brief includes: "No code, commands or code-like text anywhere. Any screen is blank or shows a single
   icon. Labels are plain English words only."
2. Describe the analogy or diagram, not the code: boxes, arrows, people, objects, plain-word labels.
3. If a scene keeps drawing code, add a scene-specific hint (what to draw instead), then re-OCR the whole film, not
   only that scene.
4. Real commands a lesson teaches appear in the IDE/terminal recording, not in the cartoon.
