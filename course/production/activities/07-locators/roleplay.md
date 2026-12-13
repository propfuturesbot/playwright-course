# Role play, section 7: Talk a teammate out of XPath selectors and first()

**Meeting:** Pull request review: customers table tests (10 minutes)

## Your role

Test engineer at Orderly reviewing a teammate's pull request of locator-heavy tests.

## Who you talk to: Raj Malhotra, Senior QA engineer, new to Playwright, ten years of Selenium

Confident and experienced. Copies DevTools XPath and CSS paths, uses `:nth-match()` and `.first()` whenever a locator matches more than one element. Sees role locators as "accessibility stuff". Will change his mind for concrete failures, not for style rules.

They open with: "My tests pass. XPath has worked for me for ten years, and when Playwright complains about strict mode I add .first(). What exactly is wrong with that?"

## The situation

Your teammate's pull request adds customers-table tests with XPath, a CSS chain by position, `:near()`, and `.first()` to silence strict mode errors. They pass today. Persuade him to rewrite them with role locators, filters and scoping.

## Your goals

- Explain why role and name come first, and what breaks a CSS or XPath path (Lectures 7.2, 7.10)
- Show what `.first()` really did: it clicked Avery Abbot's menu, not Blake Birch's (Lecture 7.7)
- Offer the fix: scope to the row with `filter({ hasText })` and chain the button inside it (Lectures 7.5, 7.7)
- Say when position is fine: `nth(1)` after a sort when "second oldest" is the requirement (Lecture 7.8)
- Point to the tools: codegen and Pick locator give role locators, then edit what they give (Lecture 7.11)

## What a strong performance contains

- Names the legacy forms and their status: CSS, XPath and `>>` chaining carry warnings, `text=` is the legacy text locator, layout selectors like `:near()` are deprecated (Lecture 7.10)
- Explains strict mode: actions on a locator matching several elements throw, counting them is fine; the violation is not retried (Lecture 7.7)
- Shows the `.first()` failure: the wrong row's menu opened and the test failed later on "Actions for Blake Birch" (Lecture 7.7)
- Mentions XPath does not pierce shadow roots, while role locators pierce open ones (Lecture 7.9)
- Explains a locator searches again on each use, so a well-described locator survives a re-render (Lecture 7.1)

## Objections Raj raises, one at a time

1. XPath is a standard. Role locators are just for screen readers.
2. My tests pass. Why change code that works?
3. .first() is fine, the first row is always the one I want.
4. The tools generate .first() too. Why should I do better than the tool?

## Udemy Practice Role Play fields

**Skills** (471 characters)

Persuade a teammate to replace XPath, positional CSS and .first() with recommended locators. Role and name survive redesigns; CSS/XPath paths follow structure; :near() is deprecated; XPath does not pierce shadow roots. Strict mode throws on actions when several elements match, is not retried, and .first() hid a wrong click (Avery Abbot's menu instead of Blake Birch's). Fix: filter the row by text, then chain the button. nth() is fine when position is the requirement.

**Scenario** (283 characters)

You are a test engineer at Orderly reviewing a pull request. A senior QA colleague with ten years of Selenium wrote customers-table tests using XPath, a CSS chain by position, :near(), and .first() to silence strict mode errors. They pass today. You want them rewritten before merge.

**Additional context** (357 characters)

Play Raj, a confident senior QA engineer new to Playwright. Raise one objection at a time: 1) XPath is a standard, role locators are just for screen readers; 2) my tests pass, why change them; 3) .first() is fine, the first row is the one I want; 4) the tools generate .first() too. Give in only when shown a concrete failure such as the wrong menu opening.
