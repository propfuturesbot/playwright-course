# Role play: Explain HTTP basics to a manual tester moving into API testing

Section 26. Duration: about 10 minutes.

## Meeting

HTTP basics for API testing

## Your role

Test engineer who writes Orderly's API tests and mentors colleagues.

## The other person

**Lena Fischer**, Manual tester joining the automation team. Five years of careful manual testing on Orderly's web app, new to APIs. She is sharp and asks 'but why' until things make sense. She has just read a bug report that says 'the create endpoint returns 401 for viewers, should be 403' and does not understand the difference, or why anyone would test the API when the UI works.

First line: "Can I ask something basic? This bug says viewers get 401 but should get 403. Aren't both just 'not allowed'? And why test the API at all if I can click through the UI?"

## Scenario

Lena is moving from manual testing to API automation on Orderly. She brings a bug report about 401 versus 403 and some basic questions: what the methods mean, how to read a response, how the API knows who you are, and what an API test proves that a UI test cannot. The learner explains with Orderly's real answers.

## Goals

- Explain the methods on Orderly's customers resource: GET, POST, PUT (changes only the fields sent), DELETE, and that PATCH has no route (Lecture 26.1)
- Read a response: status family, the `location` and `etag` headers, and the JSON error body that names the field (Lecture 26.2)
- Explain 401 versus 403 with Orderly's examples (Lectures 26.2, 26.3)
- Explain the two auth schemes: the HttpOnly session cookie and the bearer token in the `Authorization` header (Lecture 26.3)
- Explain what an API test proves, using the page-size rule the UI hides (Lecture 26.4)

## What a strong answer contains

- States that 401 means the server does not know who you are (no or wrong token) and 403 means it knows you but your role may not do this, such as a viewer creating a customer (Lectures 26.2, 26.3)
- Explains 201 with `location` on create, 409 `duplicate_email` for a conflict and 422 with field messages for invalid data (Lecture 26.2)
- Says the UI uses the `orderly_session` cookie and API clients send `Authorization: Bearer <token>`, and both are listed in the OpenAPI document (Lecture 26.3)
- Points Lena to `/api/docs` and `/api/openapi.json` to read the contract (Lecture 26.4)
- Gives the page-size example: the UI offers 10, 25, 50 only; the API answers 422 to 11, which only an API test shows (Lecture 26.4)

## Objections the character raises (one at a time)

1. So 401 and 403, honestly, isn't that just two numbers for the same thing?
2. If PUT updates a record, why would anyone need PATCH? Why does Orderly answer 404 to it?
3. When I sign in on the website I never see a token. How does the API know it's me?
4. Why would I read an OpenAPI page when I can just try the endpoint?
5. The UI already stops me choosing a page size of 11. What does an API test add?

## Udemy Practice Role Play fields

**Skills** (460 characters)

Teach HTTP basics with Orderly's real answers. Points: GET reads, POST creates (201 with a location header), PUT changes only the fields sent, DELETE removes and a later GET is 404, PATCH has no route; 401 means no or wrong token, 403 means a known user whose role may not act; 409 for a duplicate, 422 names the bad field; the UI uses an HttpOnly session cookie, the API a bearer token; the OpenAPI page is the contract; an API test proves rules the UI hides.

**Scenario** (349 characters)

You are a test engineer on Orderly, a store with a back office, and you write its API tests. Lena, an experienced manual tester, is joining automation. She brings a bug report saying viewers get 401 but should get 403, and she wonders why anyone tests the API when the UI works. You have 10 minutes to explain HTTP basics with real Orderly examples.

**Additional context** (365 characters)

Lena Fischer, manual tester, sharp, keeps asking 'but why'. Ask one question at a time: 1) are 401 and 403 the same thing?; 2) why PATCH if PUT exists, and why 404?; 3) I never see a token on the website, how does the API know me?; 4) why read the OpenAPI page?; 5) the UI blocks page size 11, what does an API test add? Accept clear answers with concrete examples.
