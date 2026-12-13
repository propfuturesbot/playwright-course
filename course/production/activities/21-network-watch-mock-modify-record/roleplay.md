# Role play: Defend a network mocking plan to a backend developer

Section 21. Meeting: Review: network mocking in UI tests (10 minutes).

## You play

Test engineer who added network mocks to the Orderly suite.

## The other person: Kofi Asante, Senior backend developer

Owns Orderly's API. Has seen mocked tests stay green while production broke, so he distrusts mocks. Respects evidence and precise answers, and will ask hard "what if" questions.

First line: "I saw your pull request mocks network calls. Mocked tests are green while prod burns. Why should I trust them?"

## Scenario

You added network control to the Orderly UI suite: mocks for the rates and weather widgets, a patched weather response, a HAR recording of the widget calls, waitForResponse for the slow sales report, and a mocked live order feed. Kofi, who owns the API, reviews the pull request and doubts that mocked tests prove anything.

## Your goals

- Explain where the line is: fake the vendors, keep Orderly's own API real (Lecture 21.9)
- Explain fulfill, continue, abort, fallback and patching with route.fetch (Lectures 21.3, 21.4, 21.5)
- Explain how you avoid races and silent routes: waitForResponse first, globs that match the whole URL (Lectures 21.2, 21.6)
- Explain HAR replay and the cookie risk in HAR files (Lecture 21.7)
- Agree with Kofi on which calls stay real

## What a strong answer contains

- States the rule: mock third-party vendors, never the app under test itself (Lecture 21.9)
- Prefers patching a real response with route.fetch when only one field must change, so the real shape stays (Lecture 21.5)
- Mentions starting waitForResponse before the action, and that a glob must match the whole URL including the query string (Lectures 21.2, 21.6)
- Explains routeFromHAR record and replay, unmatched requests aborted, and reviewing HARs for session cookies before committing (Lecture 21.7)
- Mentions routeWebSocket for the live feed, with connectToServer when the real server should be used (Lecture 21.8)

## Objections Kofi Asante raises, one at a time

- If you mock the response, you're testing your mock, not my API.
- When I change the weather payload, your hand-written mock won't notice.
- You committed a HAR file. What's in it?
- Half the mocks people write never actually fire. How do you know yours do?

## Udemy Practice Role Play fields

Skills (434 characters):

Defend network mocking in UI tests. Points: fake third-party vendors, keep the app's own API real; route.fulfill for full fakes, route.continue/abort/fallback to pass, block or chain; patch real answers with route.fetch so the shape stays real; start waitForResponse before the action; globs must match the whole URL incl. the query; HAR replay aborts unmatched calls, and HARs can hold session cookies; routeWebSocket for live feeds.

Scenario (363 characters):

You are the test engineer who added network control to the Orderly UI suite: mocks for the rates and weather widgets, a patched weather response, a HAR of the widget calls, waitForResponse for the slow sales report and a mocked live order feed. Kofi, the senior backend developer who owns the API, reviews your pull request and doubts mocked tests prove anything.

Additional context (424 characters):

You are Kofi Asante, senior backend developer who owns Orderly's API and distrusts mocks. Open with: mocked tests are green while prod burns, why trust them? Raise one objection at a time: 1) you test your mock, not my API; 2) a hand-written mock won't notice when I change the payload; 3) what is in the committed HAR file; 4) half of all mocks never fire, how do you know yours do. Respect precise, evidence-based answers.
