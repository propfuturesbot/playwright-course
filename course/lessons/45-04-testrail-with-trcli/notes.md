# 45.4 TestRail with `trcli`

- **Type:** demo
- **Code:** `testrail.config.ts`, `orderly.spec.ts`, `testrail.yml`, `.github/workflows/lesson-45-4-testrail.yml`
- **Playwright:** 1.66.0

Written 2026-12-13 now that a TestRail trial exists (no free plan; 30-day trial).

## What it demonstrates

The official path is `trcli`, a Python tool that reads the JUnit file after the run, so TestRail stays out of the
test process. `testrail.config.ts` adds one reporter line, `['junit', { outputFile: 'test-results/junit.xml' }]`.
The workflow runs the tests, sets up Python 3.12, installs `trcli==1.16.1` and runs
`trcli -y parse_junit --title "Playwright run <n>" -f .../junit.xml`, also after failures. Host, user, project and
key come from `TR_CLI_HOST`, `TR_CLI_USERNAME`, `TR_CLI_PROJECT`, `TR_CLI_KEY` (trcli reads `TR_CLI_*` variables),
so the key is never on the command line. `-y` with the default matcher is the code-first mode: on the first upload
trcli creates the cases (matched later by `automation_id`) and the run.

`testrail.yml` and `.github/workflows/lesson-45-4-testrail.yml` are identical; only `workflow_dispatch`.

## Setup (owner, once)

- TestRail: Administration > Site Settings > API: enable the API; My Settings > API Keys: create a key.
- Repository secret `TESTRAIL_API_KEY`; repository variables `TESTRAIL_HOST` (`https://<name>.testrail.io`),
  `TESTRAIL_USERNAME` (the account's email) and `TESTRAIL_PROJECT` (the project's name, exactly).
- The `automation_id` case field (Text): trcli creates it with `-y` if the account is a TestRail administrator,
  otherwise add it by hand (trcli README, "Using Automation ID").

## Commands on camera

```sh
gh workflow run lesson-45-4-testrail.yml
# locally
npx playwright test -c course/lessons/45-04-testrail-with-trcli/testrail.config.ts
pip install trcli==1.16.1
trcli -y parse_junit --title "Playwright run" -f course/lessons/45-04-testrail-with-trcli/test-results/junit.xml
```

Real result on 2026-12-13, GitHub run 49158745088 (success), after TestRail's outage ended. Test step: `2 passed
(1.8s)`. Upload step (trcli 1.16.1, `-y`):

```text
trcli -y parse_junit --title "Playwright run 4" -f course/lessons/45-04-testrail-with-trcli/test-results/junit.xml
Processed 2 test cases in section orderly.spec.ts.
Found 2 test cases not matching any TestRail case.
Adding test cases: 2/2, Done.
Creating test run. Test run: ***/index.php?/runs/view/13
Submitted 2 test results in 4.6 secs.
```

In TestRail (project Orderly): run R13 "Playwright run 4", 2 passed (T105 "a seeded user signs in", T106 "the
sign-in page of Orderly"); the new cases are C48 "a seeded user signs in" and C49 "the sign-in page of Orderly" in
section `orderly.spec.ts`, with `Automation ID` `orderly.spec.ts.<title>`. Stills (account name blurred) are in
`course/video/captures/45-04/`. Earlier runs on 2026-12-13:

- Run 49123455511: tests passed, trcli parsed the file ("Processed 2 test cases in section orderly.spec.ts"), then
  `Error detected while checking a project: 'Authentication failed: invalid or missing user/password or session
  cookie.'`
- Run 49123872795, with the new "Check the TestRail settings" step: host starts with `https://`, no trailing slash,
  no path; user name looks like an email, no spaces; key length 41, no spaces or newlines; a plain
  `curl -u user:key .../index.php?/api/v2/get_projects` answered HTTP 401. So TestRail itself rejects the user/key
  pair; the workflow passes them correctly (trcli sends `user:key` as Basic auth, checked locally against an echo
  server). Owner to check: the key was saved (My Settings > API Keys > Add Key, then Save Settings), the user name
  is the exact sign-in email of the key's owner, and the API is enabled.

Local on 2026-12-13: `2 passed (947ms)`. `trcli --help` and `trcli parse_junit --help` (1.16.1) confirm `-h/--host`,
`--project`, `-u/--username`, `-k/--key`, `-y`, `-n`, `parse_junit -f/--title/--case-matcher`. With the `TR_CLI_*`
variables set and the host pointed at an unused local port, trcli parsed the file ("Processed 3 test cases") and
stopped at "Checking project" with a network error: the variables are read; nothing reached TestRail.

## Deliberate failure

None.

## VERIFY

- Resolved: flags from the installed trcli 1.16.1; `TR_CLI_*` from its `auto_envvar_prefix="TR_CLI"`.
- Note: trcli prints that it moved to https://github.com/sembi-oss/trcli (PyPI name and commands unchanged); the
  workflow sets `TRCLI_NO_MIGRATION_NOTICE=1`.
- Open: the first real upload, and the TestRail price and trial on recording day.
