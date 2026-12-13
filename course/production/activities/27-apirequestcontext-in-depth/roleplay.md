# Role play: Review a teammate's slow, flaky API tests in a pull request

Section 27. Duration: about 10 minutes.

## Meeting

Pull request review: API tests for customers

## Your role

Test engineer reviewing a pull request that adds API tests to Orderly's Playwright suite.

## The other person

**Sam Achebe**, Backend developer, author of the pull request. A capable backend developer writing Playwright API tests for the first time. His tests open a page just to sign in, send JSON as a form, read a status code with no other check, and one test gets 401 after signing in. He is a bit defensive because the tests 'work on my machine', but he respects a reviewer who explains the why.

First line: "Thanks for picking up my PR. Before you start: the one red test is a server bug, I'm sure. I signed in, then the API says 401. The rest are fine, right?"

## Scenario

Sam's pull request adds API tests for Orderly's customers endpoints. Every test launches a browser to sign in; one test signs in through `page.request` and then calls `/api/me` with the `request` fixture and gets 401; a create sends `form` and expects 201; assertions check only the status. The learner reviews it live with Sam and proposes concrete changes.

## Goals

- Explain the 401: `page.request` shares the browser's cookies, the `request` fixture and `newContext` have their own jars (Lecture 27.4)
- Explain `data` (JSON) versus `form` and `multipart`, and why Orderly answers 415 to a form (Lecture 27.2)
- Propose `baseURL` and `extraHTTPHeaders` in config or `test.use`, with per-call `headers` for exceptions (Lecture 27.1)
- Propose stronger assertions: `toBeOK`, exact status, headers, body fields, typed `get<T>()` (Lecture 27.3)
- Propose a separate API project that launches no browser (Lecture 27.7)

## What a strong answer contains

- Correctly diagnoses the 401 as a test bug from an isolated cookie jar, not a server bug (Lecture 27.4)
- Says `form` sends `application/x-www-form-urlencoded` and Orderly's contract takes JSON, so `data` is right (Lecture 27.2)
- Explains that a type argument types `json()` but does not prove the shape at run time, so values are still asserted (Lecture 27.3)
- Explains that fixtures are created only when a test asks for them, so an API project with only `request` launches no browser (Lecture 27.7)
- Mentions reading cookies or timing only where useful, and not asserting timing thresholds in a functional suite (Lectures 27.5, 27.6)

## Objections the character raises (one at a time)

1. I signed in, the cookie exists. Why would the API say 401 unless the server is broken?
2. JSON or form, it's the same fields. Why does the packaging matter?
3. If the status is 201, the create worked. Why check the body too?
4. I typed the response with get<Customer>(). Isn't that already a check?
5. Launching a browser costs a second. Why bother with a separate project?

## Udemy Practice Role Play fields

**Skills** (448 characters)

Review API tests and explain each fix. Points: page.request shares the browser's cookies; the request fixture and newContext have their own jars, hence the 401; data sends JSON, form sends urlencoded and Orderly answers 415; set baseURL and extraHTTPHeaders once, per-call headers win; assert status, headers and body, and remember get<T>() types json() but proves nothing at run time; an API project that only asks for request launches no browser.

**Scenario** (360 characters)

You are a test engineer reviewing a pull request from Sam, a backend developer, that adds API tests for Orderly's customers endpoints. His tests open a browser just to sign in, one gets 401 right after signing in, a create sends a form body, and most assertions check only the status code. You review it live with him for 10 minutes and agree concrete changes.

**Additional context** (352 characters)

Sam Achebe, backend developer, capable, a bit defensive, new to Playwright. Raise one point at a time: 1) I signed in, so a 401 must be a server bug; 2) JSON or form, same fields; 3) status 201 means it worked; 4) get<Customer>() is already a check; 5) a browser launch costs only a second. Accept answers that explain the mechanism, not just the rule.
