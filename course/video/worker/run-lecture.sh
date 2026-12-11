#!/usr/bin/env bash
# Make one lecture film on this worker, unattended:
#
#   ~/playwright-course/course/video/worker/run-lecture.sh 07-03            # or 7.3
#   ~/playwright-course/course/video/worker/run-lecture.sh 07-03 --reuse    # keep earlier outputs, skip Codex if done
#   ~/playwright-course/course/video/worker/run-lecture.sh 07-03 --no-upload
#
# Output: ~/playwright-course/course/video/lectures/<id>/ (film <id>.mp4, parts, check/REPORT.md, logs/) and
# s3://course-video-830749667050/lectures/<id>/ with status.json (running, done, failed, codex-limit, codex-auth).
# Exit: 0 done, 1 failed, 75 codex-limit, 76 codex-auth. See worker.py for the stages.
set -uo pipefail
export NVM_DIR="$HOME/.nvm"
# shellcheck disable=SC1091
. "$NVM_DIR/nvm.sh" >/dev/null
nvm use 22 >/dev/null
export AWS_REGION=${AWS_REGION:-us-east-1}
HERE="$(cd "$(dirname "$0")" && pwd)"
# Pull first so this run uses the newest worker.py and brief template too.
git -C "$HERE/../../.." pull --ff-only -q 2>/dev/null || true
exec python3 "$HERE/worker.py" "$@"
