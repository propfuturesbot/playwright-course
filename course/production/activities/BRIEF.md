# Section activities: quiz, role play, debugging session

One folder per course section: `course/production/activities/<NN>-<slug>/` (slugs below).
Sources of truth: `course/production/udemy-curriculum.json` (section and lecture titles; lecture "7.3" =
section 7, lecture 3), `course/lessons/<NN>-<MM>-*/notes.md` plus the lesson's code files, and
`outline/*.md` for lectures with no lesson folder (often the "Interview corner" lectures).
Playwright 1.66.0 facts only. Plain English, short sentences, no emojis.

## 1. quiz.json (5 to 8 questions)

```json
{
  "section": 7,
  "title": "Section 7 quiz: Locators",
  "questions": [
    {
      "lecture": "7.3",
      "question": "Plain text. Inline code in `backticks`. A short code snippet may use \n line breaks.",
      "answers": ["A", "B", "C", "D"],
      "correct": 2,
      "explanations": ["why A is wrong", "why B is wrong", "Correct. ... (Lecture 7.3)", "why D is wrong"],
      "source": "course/lessons/07-03-.../notes.md"
    }
  ]
}
```
Rules: exactly 4 answers, one correct; spread the correct index over 0..3 in each quiz; every explanation
names the lecture, e.g. "(Lecture 7.3)"; every fact comes from that lecture's notes/code or a real run recorded
in the notes (never from memory); no trick questions, no "all of the above", no negatives like "which is NOT"
unless unavoidable; prefer "what happens / which line fixes it / what would you use" over pure recall; cover
different lectures of the section; skip facts the notes mark TODO(verify).

## 2. roleplay.json + roleplay.md

A realistic workplace conversation that uses this section's skills (dev lead pushing back on flaky tests,
interviewer asking about fixtures, PM asking why CI is red, ...). The learner plays a test engineer.
`roleplay.json`:
```json
{
  "section": 7,
  "title": "Talk a teammate out of XPath selectors",          // <= 80 chars, shown in the curriculum
  "learner_role": "...",
  "ai_character": {"name": "...", "role": "...", "personality_and_background": "...", "first_line": "..."},
  "meeting_title": "...",
  "duration_minutes": 10,
  "scenario": "...",
  "goals": ["observable goal 1 (Lecture 7.2)", "... up to 5"],
  "evaluation_criteria": ["what a strong answer must contain, citing lectures", "..."],
  "pushback": ["objection the character raises", "..."],
  "udemy": {
    "skills": "<= 600 chars: the goal and the points the learner should make",
    "scenario": "<= 600 chars: who the learner is, the situation, who they talk to",
    "context": "<= 600 chars: persona and the objections to raise one at a time"
  }
}
```
The three `udemy` fields are what Udemy's Practice Role Play form takes (Skills, Scenario, Additional
context, 600 characters each; count them). `roleplay.md` is the same content for humans.
Every technical claim the learner is expected to make must be in the section's notes.

## 3. Debugging session (sections where code is taught)

`debug/broken.spec.ts` and `debug/fixed.spec.ts` (plus extra files only if the bug needs them, e.g.
`debug/broken.config.ts`), and `debug.md`. The bug must be a real bug type taught in the section: wrong
locator, missing await, race, wrong assertion, wrong fixture scope, bad config, bad mock route, wrong
storageState, and so on. Short: 10 to 30 lines. Tests target local Orderly through `baseURL` (sign-in
credentials and routes are in app/README.md and app/SPEC.md; reuse helpers from the lesson folders only
by copying, the activities folder must stand alone).

Run with the shared config (it starts Orderly on ORDERLY_PORT with an in-memory DB and stops it after):
```sh
cd ~/Documents/playwright-course
ORDERLY_PORT=<your port> npx playwright test -c course/production/activities <NN>-<slug>/debug/broken.spec.ts
ORDERLY_PORT=<your port> npx playwright test -c course/production/activities <NN>-<slug>/debug/fixed.spec.ts
```
broken MUST fail for the stated reason (read the error, not just the exit code; a missing-await bug may
need an assertion that shows the symptom), fixed MUST pass, both every time (run fixed 3 times with
--repeat-each=3). A run of the fixed file must not depend on the order or on other sections.

`debug.md` headings, exactly:
```
# Debugging session <N>: <title>
## The situation        (2-3 sentences: what the test should do and what goes wrong in CI/locally)
## Your task            (what the learner does; run command; "do not look at fixed.spec.ts")
## Broken test          (the full broken.spec.ts in a ```ts block)
## Hints                (2-3, scaffolded, not giving the answer)
## Questions            (2-3 questions the learner answers in writing)
## Solution             (the fix as a diff or the fixed lines in a ```ts block, then why, citing lectures)
## Answers to the questions
## Verified runs        (date, the real tail of the broken run's error and the fixed run's "passed" line)
```
If a section teaches no runnable code against Orderly (or the code needs an external service such as a
cloud grid or GitHub), write a debugging session that still runs locally (for example a reporter or
config bug); if even that is impossible, write `debug.md` with only a "## Not applicable" paragraph saying why.

## On Udemy (draft course 7499933, added 2026-12-13)

Each section ends: lectures, then "Debugging session N" (an Assignment), then the Practice Role Play, then the
section quiz. Ids are in `udemy/udemy-ids.json`; the payloads that were sent are in `udemy/`.
Instructor API used from a signed-in udemy.com tab (X-CSRFToken from the csrftoken cookie):
- Quiz: `POST /api-2.0/courses/<course>/quizzes/` then `POST /api-2.0/quizzes/<quiz>/assessments/`.
- Assignment: `POST /api-2.0/practices/ {title, course}`, `PATCH /api-2.0/practices/<id>/ {description (<= 300
  chars), estimated_duration, is_published}`, `POST .../components/ {body, type: "instruction", display_type:
  "text", sort_order: 1}`, `POST .../questions/ {body, sort_order}` then `PATCH .../questions/<q>/ {answer}`
  (max 12 questions). Built by `udemy/build_assignments.py` from `debug.md`.
- Role play: `POST /api-2.0/courses/<course>/role-plays/ {title}`, then `PATCH .../role-plays/<id>/` with the
  whole object (title, scenario, learner_role, meeting {title, duration, goals}, ai_character {name, role,
  details, first_message, avatar}, type: 2, is_published). A partial `ai_character` wipes the other fields.
  Avatars: `POST /frontends-role-play-management/api/rpc/fetchAvatars/` with body `[]` (odd ids are women).
- Order: one `PUT /api-2.0/courses/<course>/instructor-curriculum-items/ {items: JSON string}`.
Udemy coding exercises cannot run Playwright (no browser runtime), so the debugging sessions are assignments.
