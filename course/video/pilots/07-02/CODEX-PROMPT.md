Make a throwaway pilot lecture for my Udemy course "Playwright Test Automation: Basics to Mastery" with the full-visual skill (Keyframes runtime: ~/Documents/keyframes-bundle-v2-0.2.11). It answers one question: can Codex make the lecture's animated explanations as well as CourseSmith, so we can stop spending CourseSmith tokens? Work unattended to the end. Use your subagents in parallel (research, words, voice, and a builder plus a fresh reviewer for every scene), as the full-visual workflow says.

THE LECTURE
Lecture 7.2 "getByRole first, and why" (about 7 minutes in total). Its outline entry (goal, why, real example, analogy, interview questions, sketchboard ideas, 3D scene, docs, real-on-screen, story beat) is under "#### 7.2" in ~/Documents/playwright-course/outline/part-02-core-ui.md. Read it first. The lesson's real code is ~/Documents/playwright-course/course/lessons/07-02-getbyrole-first-and-why/get-by-role.spec.ts with notes.md beside it.

WHO MAKES WHAT
The film has four parts, joined in this order. You make A, B (captures) and D. I (Claude Code) make C, the coding segment, and join everything.
A. Explanation, about 3 minutes: hook on the real app; how a role locator finds an element (architecture: test code, Playwright, the browser, the accessibility tree, the element, with the request travelling through them); the theory (what a role is, what an accessible name is and where it comes from: label, aria-label, text content; why roles survive redesigns and CSS selectors do not); the analogy from the outline. Pictures and diagrams drawn the full-visual way: real things redrawn from real screens.
B. The real thing, about 1 minute inside or right after A: the Orderly sign-in page in Chrome with DevTools open on the Sign in button (Elements panel, then the Accessibility pane showing role "button" and name "Sign in"), and the page https://playwright.dev/docs/locators scrolled to the getByRole section. Capture them for real (screen recording or screenshots), then use them in the film.
C. (mine) The code in the IDE with highlights, and the real test run.
D. Ending summary, about 45 seconds: a "remember" recap of three or four points, then the last spoken sentence exactly: "Thanks for watching, and I'll see you in the next one."
Also voice my coding-segment narration: ~/Documents/playwright-course/course/video/pilots/07-02/code-narration.json. One clip per line, file name = id + .mp3, the same voice and pace as part A, words exactly as written, into ~/Documents/playwright-course/course/video/pilots/07-02/voice/.

REFERENCES FOR THE LOOK (open them before planning)
- The full-visual examples in the bundle and its taste.md.
- AlgoViz reels: the benchmark is https://www.algoviz.ai/feed?subject=system-design&reel=system-design/vertical-scaling/0 . Also look at two or three finished AlgoViz reel projects in ~/Documents/keyframes/workspace/projects (for example algoviz-chapter-reels-full-visual-v2 and the 2026-12-04-full-visual-ai-0* projects) and their outputs. Match their quality, energy and detail.
- Course look for 3D or diagram scenes: ~/Documents/playwright-course/course/production/THREEJS-PLAN.md (dark ground #09090b, blue #3d66f2, teal #0d5048, pastel peach, lilac, mint).

FORMAT CHANGES FOR A LECTURE (only for this pilot's own reel folder)
- Landscape 1920x1080 at 30 fps, not a vertical reel. Lay out the caption and stage for 16:9 in this reel's own theme and composition. Do not change shared engine files other reels use; copy what you need into the reel folder.
- One hook only. A quiet background music bed under the voice is fine.

RULES (binding, from my earlier course)
1. ZERO readable code or code-like text in any animated scene: no braces, arrows, semicolons, dollar prompts, method calls or file names drawn by you. Labels are plain English. Real code appears only in my segment C. (Real UI text captured from the real page, like "Sign in", is fine.)
2. Facts only from real sources: playwright.dev pages (locators, other-locators, best-practices), MDN pages on ARIA roles and accessible names, and what the real Orderly page shows. Keep sources.md in the reel folder. Nothing from memory.
3. Voice and tone: I sound like someone explaining to a colleague at their desk: contractions, short sentences, "here's the thing", every transition spoken ("now let's see it in DevTools"), the why behind each step. Never "in this lecture we will". The story beat from the outline (the first bug hunt at Orderly) opens the hook.
4. Voice: ElevenLabs "Tej_voice", voice id HRs5R8FwJBHvsw52nKMv, model eleven_v3. Use the ElevenLabs key already configured on this Mac for Keyframes. Never print, copy or log the key.
5. No personal names, emails or local paths in the film. The Orderly demo account admin@orderly.test / orderly123 is public test data and may appear.
6. Do not use CourseSmith or any CourseSmith tool. No paid image or video generation; if you think one is needed, say why in the report instead.
7. In ~/Documents/playwright-course, write only inside course/video/pilots/07-02/. No git commands anywhere.

THE REAL APP
Orderly lives in ~/Documents/playwright-course/app. Start your own copy on port 4500: in that folder run `PORT=4500 ORDERLY_DB=:memory: ORDERLY_SEED_DATE=2026-01-15 npm start`. The sign-in page is http://localhost:4500/login. Another agent is redesigning the app's look right now, so the styling may change between captures; roles and names will not. Stop your server when done.

DELIVERABLES, all in ~/Documents/playwright-course/course/video/pilots/07-02/
- part-a.mp4 (explanation including the real captures, ending on a spoken transition into code, for example "Now let's write it.") and part-d.mp4 (summary and the closing sentence), both 1920x1080, 30 fps, AAC 48 kHz, loudness about -16 LUFS.
- voice/c01.mp3 to voice/c10.mp3 for my segment.
- stills/ with one still per scene, transcript.md, sources.md, plan.md.
- REPORT.md: final lengths, subagents and what each did, time per stage, voice used, every service called and its cost, an OCR pass every 2 seconds over both videos listing any code-like text, and an honest comparison with CourseSmith.
