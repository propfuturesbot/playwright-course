# Role play: Show an engineering manager that Playwright covers the roadmap

Section 25. Duration: about 10 minutes.

## Meeting

Do we need a second test tool next quarter?

## Your role

Test engineer and Playwright owner on the Orderly team.

## The other person

**Tomasz Novak**, Engineering manager. Practical and cost-aware. Next quarter Orderly ships an offline catalog with a service worker, a Chrome extension for support staff, passkey sign-in and a shared component library. A vendor pitched a second tool for some of this. Tomasz wants one test stack if possible, and he wants to hear the limits as clearly as the strengths.

First line: "Before I sign the vendor contract: can our Playwright suite really test service workers, an extension and passkeys, or do we need a second tool?"

## Scenario

Orderly's roadmap has an offline catalog (service worker), a Chrome extension, passkey sign-in and a component library. A vendor offered a second tool. Tomasz asks the learner, feature by feature, whether Playwright covers it, how, and where the limits are, including the support team's request to drive an embedded WebView2 app and to run tests on the company's Selenium Grid.

## Goals

- Explain service worker testing: Chromium only, wait for control, see and route worker requests on the context (Lecture 25.1)
- Explain extension testing: persistent context with bundled Chromium and the extension arguments (Lecture 25.2)
- Explain passkey tests with the virtual authenticator and saving the passkey in storage state (Lecture 25.3)
- Explain component tests with stories and the built-in `mount` fixture, and when a plain library script fits (Lectures 25.4, 25.5)
- State the limits honestly: WebView2 through CDP on Windows, Selenium Grid experimental (Lecture 25.7)

## What a strong answer contains

- Says service worker testing works on Chromium-based browsers only and that worker requests are routed with `context.route` (Lecture 25.1)
- Names `launchPersistentContext` and says a normal context cannot load an extension (Lecture 25.2)
- Says `context.credentials.install()` emulates the authenticator, with no real device or prompt, and `storageState({ indexedDB: true, credentials: true })` saves it (Lecture 25.3)
- Explains that component tests use a normal test and the built-in `mount` fixture with a gallery page, no extra package (Lecture 25.4)
- Distinguishes WebView2 (`connectOverCDP` to an app started with a debugging port) from Selenium Grid (`SELENIUM_REMOTE_URL`, experimental) (Lecture 25.7)

## Objections the character raises (one at a time)

1. Service workers in all three browsers? Our customers use Safari too.
2. A passkey needs a fingerprint or a phone. How does a CI machine do that?
3. The vendor says component tests need their special runner. Do we need one?
4. Support wants a quick script that screenshots the dashboard every morning. Is a whole test suite overkill?
5. And the WebView2 app and our Selenium Grid? Yes or no?

## Udemy Practice Role Play fields

**Skills** (484 characters)

Show feature by feature that Playwright covers the roadmap, and name the limits. Points: service workers on Chromium only, wait for control, route worker requests on the context; extensions need launchPersistentContext; credentials.install() emulates a passkey with no device, storageState with indexedDB and credentials saves it; component tests use the built-in mount fixture; a plain playwright script suits one-off jobs; WebView2 via connectOverCDP, Selenium Grid is experimental.

**Scenario** (363 characters)

You are the test engineer who owns Orderly's Playwright suite. Next quarter brings an offline catalog with a service worker, a Chrome extension, passkey sign-in and a component library. A vendor pitched a second test tool. Tomasz, your engineering manager, wants to know feature by feature if Playwright covers it, and where it does not, before he signs anything.

**Additional context** (399 characters)

Tomasz Novak, engineering manager, practical, cost-aware, wants limits stated clearly. Ask one question at a time: 1) service workers in Safari too?; 2) how does CI do a passkey with no device?; 3) the vendor says components need a special runner; 4) is a whole suite overkill for a daily dashboard screenshot?; 5) WebView2 and our Selenium Grid, yes or no? Reward precise answers that admit limits.
