#!/usr/bin/env bash
# Makes the Linux baselines of this lesson inside the pinned
# Playwright image, the same image the CI job runs in.
# Run it with bash from the repository root.
set -euo pipefail
LESSON=course/lessons/38-07-visual-baselines-in-ci-via-docker
IMAGE=mcr.microsoft.com/playwright:v1.66.0-noble

docker run --rm --ipc=host \
  -v "$PWD:/src:ro" \
  -v "$PWD/$LESSON/gallery.spec.ts-snapshots:/out" \
  "$IMAGE" bash -c "
    set -e
    mkdir /work && cd /src
    # A copy without the Mac's node_modules.
    tar --exclude=node_modules --exclude=./test-results \
      --exclude=./playwright-report --exclude=./course/video \
      -cf - . | tar -xf - -C /work
    cd /work && npm ci --silent
    (cd app && npm ci --silent)
    npx playwright test $LESSON/gallery.spec.ts \
      --project=chromium --update-snapshots
    cp $LESSON/gallery.spec.ts-snapshots/*-linux.png /out/
  "
