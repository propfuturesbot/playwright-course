# Role play, section 39: Move the Playwright suite onto the platform team's GitLab runners

**Meeting:** Running Playwright on GitLab CI (10 minutes)

**You play:** Test engineer who owns the Playwright suite

**You talk to:** Sven Lindqvist, Platform engineer who runs the company's GitLab CI

## Scenario

The company is moving its CI to GitLab, run by the platform team. The learner's Playwright suite currently runs on GitHub Actions. Sven wants it on the company's Alpine base image with latest tags and asks how to make it faster and how to test preview deployments. The learner explains the official Playwright image, its pinned tag and flags, the GitLab sharding form from the docs, and how a run can target a preview URL.

## The character

Careful about images and security, allergic to anything unpinned. He wants every CI job to use the company's small Alpine base image and the latest tag of everything. He knows GitLab well but has never run browsers in CI. He also asks why the tests cannot just run against the preview deployments his team already creates.

First line: "We are moving every team to GitLab. I'd like your browser tests on our standard Alpine image with the latest tags. What do you need from me?"

## Your goals

- Ask for the official image mcr.microsoft.com/playwright with the tag pinned to the @playwright/test version, and explain that Alpine (musl) is not supported (Lecture 39.1)
- Explain what is in the image (browsers and Node) and what is not (the Playwright package, installed with npm ci) (Lecture 39.1)
- Explain the recommended flags --init and --ipc=host, and that root disables the Chromium sandbox, fine for trusted end-to-end tests (Lecture 39.1)
- Describe the GitLab job from the docs: parallel: N with --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL (Lecture 39.2)
- Explain how a run targets a preview: the address comes in as PLAYWRIGHT_TEST_BASE_URL, the config uses it as baseURL and starts no webServer; only the smoke set runs (Lecture 39.4)

## What a strong answer contains

- Refuses the latest tag with a reason: a package and image mismatch means Playwright cannot find its browsers (Lecture 39.1, Lecture 36.6)
- States that Alpine is not supported, not merely slower (Lecture 39.1)
- Gets the GitLab sharding variables right (Lecture 39.2)
- Mentions a JUnit file if the platform wants test results in its UI, as the Azure lecture shows (Lecture 39.3)
- Explains why the preview smoke tests make their own workspaces, so they are safe on a shared deployment (Lecture 39.4)

## Objections the character raises, one at a time

1. Our policy is the Alpine base image. Why should you get an exception?
2. Pinning versions means somebody has to bump them. Why not just use latest?
3. Running containers as root makes our security team nervous.
4. Our preview deployments are shared by everyone. Won't your tests break other people's data?

## Udemy Practice Role Play fields

**Skills** (460 characters)

Explain how to run Playwright on GitLab CI. Points: use the official image mcr.microsoft.com/playwright pinned to the same version as @playwright/test (a mismatch means the browsers are not found); Alpine is not supported; the image has browsers and Node but not the Playwright package, so run npm ci; use --init and --ipc=host; root is fine for trusted tests; shard with parallel and CI_NODE_INDEX/CI_NODE_TOTAL; target previews with PLAYWRIGHT_TEST_BASE_URL.

**Scenario** (391 characters)

You are the test engineer who owns the team's Playwright suite, which runs on GitHub Actions today. The company is moving all CI to GitLab, run by the platform team. Sven, a platform engineer, wants your tests on the company's standard Alpine image with the latest tags, and asks how to split the run and how to test the preview deployments his team creates. You agree on a setup that works.

**Additional context** (355 characters)

Sven Lindqvist, platform engineer. Careful, policy-minded, new to browsers in CI. Raise one at a time: 1) Our policy is the Alpine image; why an exception? 2) Why pin versions instead of latest? 3) Root in containers worries security. 4) Previews are shared; won't your tests break other people's data? Accept clear reasons drawn from the Playwright docs.
