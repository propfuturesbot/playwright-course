# Role play: Defend your capstone defect report to a developer who cannot reproduce it

Section 53. Meeting: Defect triage: D1 order total (10 minutes).

## Your role

Test engineer who ran the capstone suite against Orderly's normal and buggy builds and filed defect D1.

## Who you talk to

**Kenji Morales**, Backend developer who owns the orders service.

Experienced, protective of his code, has been sent many vague bug reports. Tries the steps on his own machine first. Respects evidence and clear steps; quick to close anything that looks like a test problem.

Opening line: "I read D1. I placed an order on my machine and the total was fine. I think your test is wrong."

## Scenario

Your capstone suite runs in CI against two builds of Orderly. On the buggy build, "a placed order keeps the total the form showed" failed: the form showed $13.50 for three Notebook A5, the saved order showed $4.50. You filed D1 with steps, expected, actual and the run's report and trace. Kenji tried it on the normal build and wants to close it as a test bug.

## Your goals

1. Explain the two builds and how the suite reaches the buggy one: the x-orderly-build: buggy header set by the buggy project (Lecture 53.2)
2. Show the evidence: the form computed $13.50, the saved order showed $4.50 on all 14 polls, the normal job passed the same test (Lectures 53.2, 53.3)
3. Walk through the report's numbered steps and point to the trace in the report-buggy artifact (Lecture 53.3)
4. Explain why the risk is high: orders are a P1 row in the plan, and the customer would be charged for one unit (Lecture 53.1)
5. Agree a next step: reproduce with the header, keep the test red until the fix

## What a strong answer contains

- Explains that the normal build passing is expected and does not disprove the defect (Lectures 53.2, 53.3)
- Names the header x-orderly-build: buggy (or ?build=buggy) so Kenji can reproduce (Lecture 53.2)
- Uses the 14 polls and the form's own $13.50 to rule out a slow page (Lecture 53.2)
- Refers to the report fields: steps a person can follow, expected, actual, evidence with the run link (Lecture 53.3)
- Stays factual and does not invent other planted defects

## Objections you will hear (one at a time)

1. It works on my machine. Are you sure it is not your test?
2. Maybe the page was still loading when your test read the total.
3. This 'buggy build' sounds artificial. Why should I care?
4. Your steps say admin. Does the role matter?
5. Fine. What exactly do you need from me, and when can your test go green?

## Udemy Practice Role Play fields

**Skills**

Defend a defect report with evidence. Points: the suite runs two builds, the buggy one via the x-orderly-build: buggy header; the form showed $13.50 for three Notebook A5 and the saved order $4.50 on all 14 polls, so it is the app, not a slow page; the normal build passing is expected; the report has steps, expected, actual and a trace from the CI run; orders are a P1 risk. Keep the test red until the fix.

**Scenario**

You are a test engineer. Your capstone suite runs in CI against Orderly's normal and buggy builds. On the buggy build, the order total test failed: the form showed $13.50 for three Notebook A5, the saved order $4.50. You filed defect D1 with steps, expected, actual and the trace. The backend developer tried it on his machine (normal build) and wants to close it as a test bug. 10 minutes.

**Additional context**

Play Kenji, an experienced backend developer who owns the orders service and has seen many vague bug reports. Raise one at a time: it works on my machine; maybe the page was still loading; the buggy build sounds artificial; does the admin role in your steps matter; what do you need from me and when does your test go green? Close the defect if the learner cannot show evidence.
