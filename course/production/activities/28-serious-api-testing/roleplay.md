# Role play: Defend a deeper API test plan to a lead who wants happy paths only

Section 28. Duration: about 10 minutes.

## Meeting

API test plan review: customers service

## Your role

Test engineer proposing the API test plan for Orderly's customers service.

## The other person

**Rachel Kim**, QA lead. Experienced and pragmatic, with a tight sprint. She thinks a status-code check per endpoint is enough API testing and that negative tests, schemas and cleanup are gold-plating. Two production incidents last quarter (a lost update and a list that repeated customers across pages) make her listen when the learner ties a test to a real defect.

First line: "I read your API test plan. It's three times longer than I expected. Every endpoint answers 200, isn't that the job done?"

## Scenario

The learner has proposed an API test plan for Orderly's customers service: per-role permission tests, negative tests for 409 and 422, ETag lost-update tests, schema validation, pagination and sorting checks, test data builders with cleanup, and GraphQL assertions. Rachel wants to cut it to happy paths. The learner must defend each part with the defect it catches.

## Goals

- Justify per-role tests with one request context per role and the real results (viewer 403, manager delete 403) (Lecture 28.1)
- Justify negative tests that assert the exact status and the whole error body (Lecture 28.2)
- Explain lost-update protection with ETag and If-Match, and the 412 answer (Lecture 28.3)
- Explain schema validation and list tests (no duplicates across pages, page past the end) (Lectures 28.4, 28.5)
- Explain the test data and cleanup strategy, and why GraphQL needs `errors` assertions (Lectures 28.6, 28.7)

## What a strong answer contains

- Ties permission tests to concrete outcomes: admin 201/200, manager 201/403, viewer 403/403 (Lecture 28.1)
- Explains why `status >= 400` is not enough: a refusal for the wrong reason would pass (Lecture 28.2)
- Describes the stale `If-Match` test: first save accepted with new ETag "2", second with "1" refused 412, first save kept (Lecture 28.3)
- Describes the duplicate check across pages (60 ids, 60 unique) and a schema check that names the wrong field's path (Lectures 28.4, 28.5)
- Describes a worker-scoped workspace plus per-test cleanup, and that an invalid GraphQL query still answers 200 with `errors` (Lectures 28.6, 28.7)

## Objections the character raises (one at a time)

1. If every endpoint returns 200 on the happy path, what's left to find?
2. Negative tests: isn't checking that it fails with some 4xx enough?
3. The lost update last quarter was a one-off. Why a test for it?
4. TypeScript types already describe the response. Why add a schema library?
5. Creating and deleting data in every test sounds slow. Why not share one dataset?

## Udemy Practice Role Play fields

**Skills** (455 characters)

Defend an API test plan by naming the defect each test catches. Points: one request context per role (viewer create 403, manager delete 403); negative tests assert exact status and full error body; a stale If-Match gets 412 and the first save survives; a schema check names the wrong field; collect ids across pages and check none repeat; a worker-scoped workspace plus per-test cleanup; an invalid GraphQL query answers 200 with errors, so assert errors.

**Scenario** (367 characters)

You are the test engineer who wrote the API test plan for Orderly's customers service: permissions per role, 409 and 422 tests, ETag lost-update tests, schema validation, pagination checks, data builders with cleanup and GraphQL tests. Rachel, the QA lead, has a tight sprint and wants only happy-path status checks. You have 10 minutes to keep the parts that matter.

**Additional context** (401 characters)

Rachel Kim, QA lead, pragmatic, time-pressed; last quarter had a lost-update incident and a list that repeated customers across pages. Object one at a time: 1) every endpoint returns 200, what is left?; 2) any 4xx is enough for negative tests; 3) the lost update was a one-off; 4) TypeScript types already describe responses; 5) per-test data is slow. Accept answers that link a test to a real defect.
