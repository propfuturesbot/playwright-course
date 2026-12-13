#!/usr/bin/env sh
# Runs this lesson's tests inside the official Playwright image.
# Run it from the repository root. The image tag must match
# @playwright/test in package.json: 1.66.0.
#
# --init     : a real init process, so no zombie processes
# --ipc=host : enough shared memory, so Chromium does not crash
# -v /work/node_modules (and the app's): container-only folders,
#   so the laptop's node_modules are not used inside Linux.
set -e
LESSON=course/lessons/39-01-the-playwright-image-what-is-inside-the-recommended-flags-a-local-run

docker run --rm --init --ipc=host \
  -v "$PWD":/work \
  -v /work/node_modules \
  -v /work/app/node_modules \
  -v /work/app/web/node_modules \
  -w /work \
  -e PLAYWRIGHT_HTML_OUTPUT_DIR=playwright-report/docker \
  mcr.microsoft.com/playwright:v1.66.0-noble \
  /bin/bash -c "npm ci && npm ci --prefix app && \
    npx playwright test $LESSON --project=chromium \
    --output=test-results/docker"
