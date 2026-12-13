# Role play, section 45: Keep Jira and TestRail in sync without letting them break the build

**Meeting:** Test management sync: rules for the pipeline (10 minutes)

## Your role

Test engineer who owns Orderly's Playwright suite and its links to Jira and TestRail.

## The other person

**Sandra Kowalczyk**, QA manager who reports test coverage to the release board. Organised and process-driven. Her release board reads TestRail and Jira, not CI logs. Last release, TestRail showed stale results and she was blamed. She wants every result in TestRail and every failure in Jira, automatically, and she wants the build to fail if that does not happen.

Opening line: "From now on I want every failed test filed in Jira automatically, and if the TestRail upload fails, the build should fail too. Otherwise how do I trust what the board sees?"

## Scenario

Orderly's tests carry Jira links and TestRail case IDs. A reporter files Jira bugs, and trcli uploads results to TestRail. After stale TestRail results last release, Sandra wants a failed upload to fail the build and every failure filed in Jira. You agree on rules that keep the tools in sync without making CI depend on them.

## Your goals

- Explain how tests link to issues and cases with annotations, tags and case IDs in titles (Lectures 45.1, 45.5)
- Explain how the Jira reporter avoids flooding Jira with duplicate bugs (Lecture 45.2)
- Explain why a test-management outage must not turn the build red, and where the results are kept (Lecture 45.6)
- Explain how results reach TestRail on the right cases without creating duplicates (Lectures 45.4, 45.5)
- Say which of these integrations cost money (Lecture 45.7)

## What a strong answer contains

- Describes the `issue` annotation with the Jira URL, `@` tags with `--grep`, and `[C123]` case IDs in titles (Lectures 45.1, 45.5)
- Explains the dedupe: search for an open bug with the test's label, comment if found, create otherwise; runs only on main with a token; a Jira error is logged, never thrown (Lecture 45.2)
- Argues that the build must reflect the tests, not the tool's uptime: the sync reporter warns, the exit code stays the tests' own, and junit.xml keeps the results for a later upload (Lecture 45.6)
- Recommends `trcli -n parse_junit --case-matcher name` for fixed IDs, and explains that `-y` with the auto matcher created duplicate cases (Lecture 45.5)
- States that annotations and tags need no account, Xray is a paid Marketplace app, and TestRail has no free plan (Lecture 45.7)

## Objections you will hear (one at a time)

1. If the upload fails silently, nobody will notice. Why not fail the build?
2. Won't auto-filing flood Jira with the same bug every night?
3. How does TestRail even know which case a Playwright test is?
4. Last time someone's upload created a hundred new cases. How do I know that won't happen again?
5. Do we need to buy anything for this?

## Udemy Practice Role Play fields

**Skills** (452 characters)

Agree how tests stay in sync with Jira and TestRail without CI depending on them. Points: issue annotations, @ tags and [C123] case IDs in titles link tests to issues and cases; the Jira reporter searches for an open bug by label and comments instead of filing duplicates; a tool outage only warns, the exit code stays the tests', junit.xml keeps results; trcli -n --case-matcher name avoids new cases; annotations are free, Xray and TestRail are paid.

**Scenario** (384 characters)

You are the test engineer who owns the Orderly app's Playwright suite. Tests carry Jira links and TestRail case IDs; a custom reporter files Jira bugs and trcli uploads results to TestRail. After stale TestRail results embarrassed the QA manager at the last release board, she wants every failure auto-filed and a failed upload to fail the build. You meet to agree the pipeline rules.

**Additional context** (425 characters)

Play Sandra, a QA manager whose release board reads TestRail and Jira. Organised, was blamed for stale results. Raise one at a time: 1) A silent upload failure goes unnoticed, why not fail the build? 2) Won't auto-filing flood Jira? 3) How does TestRail know which case a test is? 4) An upload once created a hundred new cases, how do I know it won't recur? 5) Do we need to buy anything? Accept answers with a concrete rule.
