# Role play, section 41: Decide with a delivery manager between Allure and the HTML report

**Meeting:** Test reporting for client reviews (10 minutes)

**You play:** Test engineer who set up the Playwright and Allure reports

**You talk to:** Isabel Duarte, Delivery manager

## Scenario

The team's Playwright suite writes the built-in HTML report. The learner has also set up allure-playwright and the Allure 3 report tool. Isabel, the delivery manager, wants Allure for client reviews, with owners, severities, trends and categories, and wants to drop the HTML report. The learner explains what Allure adds, what it costs to keep history, how it is published, and why engineers still want the HTML report and its trace.

## The character

Presents test results to clients every sprint. She saw an Allure report at a conference and loved the owners, severities, trend graphs and categories. She wants to drop the Playwright HTML report entirely, publish Allure for the client, and see a pass-rate trend over many weeks. She is not technical but asks sharp questions.

First line: "I want Allure for our client reviews, with trends and owners, and I want to switch off that other report. How quickly can you do it?"

## Your goals

- Explain the two parts of Allure: the allure-playwright reporter writes results, the Allure 3 tool (npm, Node 22.18 or newer) generates the report (Lecture 41.1, Lecture 41.2)
- Explain what the tests add for her: owner, tags, severity, business steps and attachments through the runtime API (Lecture 41.3)
- Explain that history is one history.jsonl file that must be kept between runs, and that the official GitHub Pages recipe does not carry it; the course restores it from the gh-pages branch (Lecture 41.4, Lecture 41.5)
- Explain categories and environment information, for example the app version and the browser (Lecture 41.6)
- Argue for keeping both reports: in the HTML report the error and the trace are one or two clicks away, in Allure three clicks to the error (Lecture 41.6)

## What a strong answer contains

- Describes the reporter plus tool setup correctly, including that one run can write both reports (Lecture 41.2, Lecture 41.6)
- Is honest about history: it needs history.jsonl to survive between CI runs, which takes extra workflow steps (Lecture 41.4, Lecture 41.5)
- Mentions that allure-results must be emptied before a fresh run, or old results mix in (Lecture 41.2, Lecture 41.4)
- Warns that a published report can be public on a public repository and may carry secrets from logs and traces (Lecture 37.7, Lecture 36.7)
- Ends with a clear recommendation the manager can act on

## Objections the character raises, one at a time

1. If Allure looks better, why keep the Playwright report at all?
2. The trend graph is what the client wants. Why can't it just remember every run?
3. Can we publish it on a public link so the client can open it any time?
4. Owners and severities sound like extra work for the testers. Is it worth it?

## Udemy Practice Role Play fields

**Skills** (440 characters)

Recommend a reporting setup for client reviews. Points: Allure has two parts, the allure-playwright reporter and the Allure 3 tool (Node 22.18+); tests add owner, tags, severity, steps and attachments; history lives in one history.jsonl that CI must keep, the official Pages recipe does not; categories group failures; one run can write both reports, and the HTML report is the quickest way to the error and trace, so keep it for engineers.

**Scenario** (395 characters)

You are the test engineer who set up the team's Playwright reports, including allure-playwright and the Allure 3 tool. Isabel, the delivery manager, presents test results to a client every sprint. She saw Allure at a conference and wants it for client reviews, with owners, trends and categories, and wants to switch off the Playwright HTML report. You explain the options and recommend a setup.

**Additional context** (379 characters)

Isabel Duarte, delivery manager. Not technical, sharp questions. Raise one at a time: 1) If Allure looks better, why keep the other report? 2) Why can't the trend graph just remember every run? 3) Can we put it on a public link for the client? 4) Owners and severities sound like extra work; worth it? Accept an honest answer on history and publishing and a clear recommendation.
