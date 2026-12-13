# Role play: Explain what a green accessibility scan does and does not prove

Section 24. Duration: about 10 minutes.

## Meeting

What can we promise about accessibility?

## Your role

Test engineer who added axe scans to Orderly's Playwright suite.

## The other person

**Dana Okafor**, Product manager preparing a customer accessibility statement. Organised and deadline-driven. A large customer asked whether Orderly is accessible, and Dana heard the suite now runs accessibility scans. She wants to write "fully WCAG compliant, verified by automated tests" in the reply today. She is not technical but asks good follow-up questions and does not like surprises later.

First line: "Great news that we scan for accessibility now. The dashboard scan is green, so I can tell the customer we're fully WCAG compliant, right?"

## Scenario

The suite now scans Orderly with @axe-core/playwright. The dashboard and sign-in scans pass; the shop scan found a real serious issue on the cart link, which is ticketed and excluded. Dana wants to tell a customer Orderly is fully WCAG compliant. The learner must explain honestly what the scans prove, what they cannot, and how known issues are handled.

## Goals

- Explain that automated scans catch only some problems and must be combined with manual checks and user testing (Lecture 24.1)
- Give a concrete example of each: a button with no name (machine) versus whether the control order makes sense (person) (Lecture 24.1)
- Report the real finding on the shop: `label-content-name-mismatch` on the cart link, impact serious (Lecture 24.2)
- Explain how the known issue is handled without hiding new ones: `exclude` of one element, or a fingerprint snapshot (Lecture 24.3)
- Explain that the WCAG scans use `withTags` for WCAG 2.0 and 2.1 A and AA (Lectures 24.2, 24.3)

## What a strong answer contains

- Refuses to claim full compliance from a green scan and says why (Lecture 24.1)
- Describes what the dashboard scan checked: the loaded page, with no violations, after waiting for the heading (Lecture 24.2)
- Names the shop issue accurately: the cart link's accessible name does not contain its visible text (Lecture 24.2)
- Explains `exclude('.store-cart')` versus `disableRules`, and that a new violation still fails the build (Lecture 24.3)
- Proposes a next step for what the scan cannot cover, such as a manual review of key flows (Lecture 24.1)

## Objections the character raises (one at a time)

1. The scan has hundreds of rules. If they all pass, what's left to check?
2. If the shop has an issue, why not just switch that rule off so everything is green?
3. You excluded the cart link. Isn't that hiding a problem from the customer?
4. What's the difference between 'best practice' and WCAG? Does it matter for the customer?
5. So what can I actually write in the reply today?

## Udemy Practice Role Play fields

**Skills** (460 characters)

Explain honestly what an automated accessibility scan proves. Points: scans catch only some problems and must be combined with manual checks and user testing; a machine finds a button with no name but cannot judge if the order makes sense; the shop scan found a real serious issue (cart link name does not contain its visible text); exclude one element rather than disable a rule, so new issues still fail; withTags limits scans to WCAG 2.0/2.1 A and AA rules.

**Scenario** (392 characters)

You are the test engineer who added axe scans to Orderly's Playwright suite. Dashboard and sign-in scans pass; the shop scan found a serious issue on the cart link, now ticketed and excluded. Dana, a product manager, wants to tell a large customer today that Orderly is fully WCAG compliant, verified by automated tests. You have 10 minutes to set her expectations and agree what she can say.

**Additional context** (376 characters)

Dana Okafor, product manager, organised, not technical, hates surprises. Raise one objection at a time: 1) hundreds of rules pass, what is left?; 2) just switch the failing rule off; 3) excluding the cart link hides a problem; 4) best practice versus WCAG, does it matter?; 5) what can I write today? Accept honest, concrete answers; push back on any claim of full compliance.
