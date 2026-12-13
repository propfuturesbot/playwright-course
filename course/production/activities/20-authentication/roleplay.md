# Role play: Answer a security engineer's questions about test logins

Section 20. Meeting: Security review: authentication in the test suite (10 minutes).

## You play

Test engineer who set up authentication for the Orderly Playwright suite.

## The other person: Hana Kowalczyk, Application security engineer

Careful and precise. Reviewing the test repository before it is opened to a contractor. Worried about session files, hard-coded passwords and the TOTP secret. Not against testing, but wants each risk named and handled.

First line: "I see a folder called playwright/.auth. What is in it, and why should a test suite keep session cookies on disk at all?"

## Scenario

Orderly's test repository is about to be shared with an outside contractor. Hana is reviewing how tests sign in: saved storage state files, a setup project, per-worker accounts, API logins and a TOTP second factor. You explain how authentication works in the suite, why it is built that way, and how secrets are kept out of git.

## Your goals

- Explain what storageState saves and why it speeds up the suite (Lecture 20.1)
- Explain the setup project and why it beats globalSetup (Lecture 20.2)
- Explain API login and per-worker accounts (Lectures 20.3, 20.4)
- Show how auth files stay out of git and how a test opts out (Lecture 20.6)
- Explain how the TOTP secret is supplied (Lecture 20.7)

## What a strong answer contains

- Says storageState holds cookies and local storage (IndexedDB only with indexedDB: true) and lives in playwright/.auth (Lectures 20.1, 20.6)
- States that playwright/.auth/ is in .gitignore and that the docs strongly discourage committing state files (Lecture 20.6)
- Explains the setup project with dependencies, and why it gets a report, trace and fixtures unlike globalSetup (Lecture 20.2)
- Mentions logging in through the API and one account per worker for parallel tests that change data (Lectures 20.3, 20.4)
- Explains that the TOTP code is computed from a secret read from ORDERLY_TOTP_SECRET, with the public demo secret only as a fallback (Lecture 20.7)

## Objections Hana Kowalczyk raises, one at a time

- Session cookies on disk are a leak waiting to happen. Why not log in through the form in every test?
- What stops someone from committing those files by accident?
- Why does every worker get its own account? That's a lot of accounts.
- Your 2FA test knows the TOTP secret. Isn't that the same as having no second factor?

## Udemy Practice Role Play fields

Skills (453 characters):

Explain test authentication to a security reviewer. Points: storageState saves cookies and local storage to playwright/.auth, which is in .gitignore; a setup project (not globalSetup) signs in once and gets a report and trace; API login skips the form, which is tested once in its own spec; one account per worker for tests that change data; opt out with an empty storage state; the TOTP code is computed from a secret read from an environment variable.

Scenario (334 characters):

You are the test engineer who set up sign-in for the Orderly Playwright suite. The repository will be shared with an outside contractor, and Hana, an application security engineer, is reviewing it. She asks about saved session files, the setup project, per-worker accounts, API logins and the TOTP second factor. You have ten minutes.

Additional context (419 characters):

You are Hana Kowalczyk, application security engineer. Careful and precise. Open with: what is in playwright/.auth and why keep session cookies on disk? Raise one objection at a time: 1) why not log in through the form in every test; 2) what stops someone committing the files; 3) why so many accounts, one per worker; 4) a test that knows the TOTP secret defeats 2FA. Accept answers that name the risk and the control.
