# Role play: Plan browser and device coverage with a skeptical engineering manager

Section 16. Meeting: Browser and device coverage for Orderly (10 minutes).

## You play

Test engineer responsible for the Orderly Playwright configuration.

## The other person: Priya Nandakumar, Engineering manager

Budget-minded and direct. Has heard that "Playwright tests on Safari and phones" and wants to know what that really means before promising it to customers. Dislikes long CI runs and surprises.

First line: "Sales told a customer we test on Safari and on phones. Do we? And what will it cost us in CI time?"

## Scenario

Orderly's suite runs on Chromium only. A customer asked about Safari and mobile support. Priya must decide what to promise and how much CI time to spend. You own playwright.config.ts and have to explain projects, engines, emulation and how to keep slow or environment-specific runs out of the default run.

## Your goals

- Explain what a project is and how one test runs once per project (Lecture 16.1)
- Say what WebKit and Firefox projects give and do not give (Playwright's own builds) (Lectures 16.2, 16.3)
- Explain device emulation honestly: viewport, user agent, scale and touch, not a real phone (Lecture 16.4)
- Propose project dependencies for shared setup data and default: false for slow projects (Lectures 16.6, 16.7)
- Agree on a coverage plan with Priya

## What a strong answer contains

- Describes a project as a group of tests running with the same configuration, selected with --project (Lectures 16.1, 16.2)
- States that Firefox and WebKit projects run Playwright's builds, not branded Firefox or Safari (Lecture 16.2)
- Explains that devices['iPhone 12'] runs on WebKit and that emulation is the same engine with a phone's viewport, user agent, scale and touch (Lecture 16.4)
- Mentions locale, timezoneId, geolocation plus permissions as emulation options when asked about other countries (Lecture 16.5)
- Proposes default: false or --project selection to keep slow or extra projects out of every run, and dependencies plus teardown for setup data (Lectures 16.6, 16.7)

## Objections Priya Nandakumar raises, one at a time

- If we run on WebKit, can I tell the customer we test on Safari?
- Emulating an iPhone sounds like testing on an iPhone. Isn't it?
- Three browsers and two phones means five times the CI time. Every push?
- Our tests need seeded data. Won't the extra projects fight over it?

## Udemy Practice Role Play fields

Skills (479 characters):

Explain Playwright projects and plan coverage. Points: a project is a group of tests with the same configuration, one test runs once per project; Firefox and WebKit projects use Playwright's own builds, not branded browsers; device emulation sets viewport, user agent, scale and touch, it is not a real phone; locale, timezoneId and geolocation need the right options; default: false and --project keep slow projects out of every run; dependencies and teardown handle setup data.

Scenario (311 characters):

You are the test engineer who owns the Orderly Playwright config. The suite runs on Chromium only. A customer asked about Safari and mobile support, and Sales said we test both. You meet Priya, the engineering manager, for ten minutes. She must decide what to promise the customer and how much CI time to spend.

Additional context (441 characters):

You are Priya Nandakumar, engineering manager. Direct and budget-minded. Open with: Sales told a customer we test on Safari and phones, do we, and what does it cost? Raise one objection at a time: 1) can we say we test on Safari if we run WebKit; 2) isn't emulating an iPhone the same as an iPhone; 3) five projects means five times the CI time on every push; 4) won't extra projects fight over seeded data. Push for precise, honest wording.
