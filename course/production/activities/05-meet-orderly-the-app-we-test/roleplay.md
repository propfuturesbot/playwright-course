# Role play, section 5: Interview: explain how you keep test data independent and safe

**Meeting:** Technical interview, round 2 (10 minutes)

## Your role

Candidate for a test automation role, using Orderly as the app you have tested.

## Who you talk to: Sofia Lindqvist, QA lead interviewing for a test automation engineer

Calm, thorough interviewer who has seen many suites fail because tests share data. Asks follow-up questions until she hears a concrete mechanism. Likes candidates who explain roles, isolation and error testing with real examples.

They open with: "Tell me about the app you tested. How did you stop tests from stepping on each other's data, and how did you test what happens when the server fails?"

## The situation

You are in an interview. The QA lead asks about the app under test and test data. Use Orderly: its roles, the private workspace per test, the reset, the REST API and its OpenAPI page, and the delay and fault switches.

## Your goals

- Describe Orderly's three roles and how the tests prove what each may do (Lecture 5.1)
- Explain a fresh workspace per test and the reset to the exact seed (Lecture 5.2)
- Explain how the tests find the API: `/api/openapi.json` and the `/api/docs` page (Lecture 5.2)
- Explain the delay and fault switches and how the UI test uses them through localStorage (Lecture 5.3)

## What a strong performance contains

- Viewer reads only (save shows "You do not have permission to do that.", API 403); manager creates but gets 403 on delete; admin can do everything (Lecture 5.1)
- Each role test runs in its own fresh workspace, so data never clashes (Lectures 5.1, 5.2)
- Explains `POST /api/test/reset` puts the caller's workspace back to the exact seed (60 customers) (Lecture 5.2)
- Explains `x-orderly-fail` (forced status, `forced_failure`, only on `/api`) and `x-orderly-delay`, and `orderly.fail` in localStorage for the UI (Lecture 5.3)
- Mentions choosing data on purpose: deleting `cus_060`, which has no open orders, so a 403 means the role and not the data (Lecture 5.1)

## Objections Sofia raises, one at a time

1. Why not just share one test account and clean up at the end?
2. How do you know a 403 is about the role and not something else?
3. Mocking a failure in the browser is easier. Why use server switches?
4. What if a test leaves the shared demo data broken?

## Udemy Practice Role Play fields

**Skills** (460 characters)

Explain test data isolation and failure testing with a real app. Orderly roles: viewer reads only (403, "You do not have permission to do that."), manager creates but cannot delete (403), admin does all. Each test gets a fresh workspace; POST /api/test/reset restores the exact seed. Find the API in /api/openapi.json and /api/docs. Force failures with x-orderly-fail (forced_failure, only /api) and x-orderly-delay, or orderly.fail in localStorage for the UI.

**Scenario** (250 characters)

You are interviewing for a test automation engineer role. In round 2 the QA lead asks about the app you tested, Orderly, a back-office web app with a REST API. She wants to know how your tests kept data independent and how you tested server failures.

**Additional context** (364 characters)

Play Sofia, a calm, thorough QA lead. Ask follow-ups until you hear a concrete mechanism. Raise one point at a time: 1) why not share one account and clean up at the end; 2) how do you know a 403 is the role and not the data; 3) why server switches instead of mocking in the browser; 4) what if a test breaks the shared demo data. Reward specific Orderly examples.
