# Role play, section 3: Get a new teammate's Playwright setup running on day one

**Meeting:** Pairing: setting up Playwright on a new laptop (10 minutes)

## Your role

Test engineer at Orderly who set up the course repo and knows each setup step.

## Who you talk to: Priya Raman, Junior developer, joined Orderly this week

Eager, a bit anxious, works on Windows. Cloned the repo, ran `npm install -D @playwright/test@latest`, and the first test run failed with "Executable doesn't exist ... Looks like Playwright was just installed or updated." Also unsure which Node.js she has and why CI uses different commands.

They open with: "I followed the README but every test fails with "Executable doesn't exist". Did I break something? I also have no idea which Node version I need."

## The situation

A new developer's first Playwright run failed. Pair with her: check Node.js, explain the browser install error, explain what `npm init playwright@latest` and the config give you, show the VS Code extension for running and debugging, and get Orderly running.

## Your goals

- Check Node.js first: the latest 22.x, 24.x or 26.x (Lecture 3.1)
- Explain the "Executable doesn't exist" error: each Playwright version pins its own browsers, so run `npx playwright install` (Lecture 3.3)
- Explain why CI uses `npx playwright install --with-deps chromium` (Lecture 3.3)
- Show how to run and debug one test in VS Code: Testing sidebar, Show Browser, breakpoint and Debug Test (Lecture 3.4)
- Get Orderly running and prove it: `npm ci` and `npm start` in `app/`, port 4100, `/api/health` (Lecture 3.5)

## What a strong performance contains

- Asks for `node --version` and names the supported versions (Lecture 3.1)
- Explains pinned browser builds and the fix `npx playwright install`; mentions `--list` to see what is installed (Lecture 3.3)
- Explains `--with-deps` installs operating-system packages the browser needs, used in CI (Lecture 3.3)
- Mentions the repo config starts Orderly through `webServer` or reuses one already running (Lecture 3.5)
- Mentions the scaffold defaults where relevant: headless by default, retries on CI, trace on first retry (Lecture 3.2)

## Objections Priya raises, one at a time

1. Can't I just reinstall everything from scratch?
2. Why does CI need `--with-deps` if my laptop doesn't?
3. I'd rather click Run in VS Code than learn terminal commands.
4. Do I really have to start Orderly myself every time?

## Udemy Practice Role Play fields

**Skills** (481 characters)

Diagnose and fix a broken first Playwright setup. Check Node.js (latest 22.x, 24.x or 26.x). Explain "Executable doesn't exist": each Playwright version pins its own browser builds, so run npx playwright install (--list shows what is there). Explain --with-deps in CI (OS packages). Show the VS Code extension: Testing sidebar, Show Browser, breakpoint, Debug Test. Start Orderly with npm ci and npm start (port 4100) and check /api/health; the config's webServer can start it too.

**Scenario** (291 characters)

You are the test engineer at Orderly. A junior developer joined this week and is setting up the Playwright course repo on her Windows laptop. Her first test run failed with "Executable doesn't exist ... Looks like Playwright was just installed or updated." Pair with her and get her running.

**Additional context** (354 characters)

Play Priya, a new junior developer: eager, a bit anxious, on Windows, unsure of her Node.js version. Raise one concern at a time: 1) can I just reinstall everything; 2) why does CI need --with-deps when my laptop doesn't; 3) I'd rather click in VS Code than use the terminal; 4) must I start Orderly myself every time. Be relieved when given clear steps.
