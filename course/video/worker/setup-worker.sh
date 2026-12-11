#!/usr/bin/env bash
# One-time setup of a course video worker (Ubuntu 24.04, run as ubuntu, from the coursesmith-recorder image).
# Idempotent: safe to run again. Needs the instance role course-video-worker.
#
#   bash setup-worker.sh            # everything
#
# Installs: apt tools (ffmpeg, Xvfb, tesseract, build tools), AWS CLI v2, Node 22 (nvm), the Codex CLI (pinned),
# the course repo (~/playwright-course) with npm ci at the root, app/ and course/video, Playwright Chromium,
# the Keyframes bundle (~/keyframes, from S3 without node_modules / .env*, then npm ci here), the Codex skills
# (~/.codex/skills, from S3), whisper.cpp and its model for Keyframes' align.py, and ~/.codex/config.toml.
# Secrets are NOT fetched here: run-lecture.sh fetches them before every lecture.
set -euo pipefail
BUCKET=${BUCKET:-course-video-830749667050}
CODEX_VERSION=${CODEX_VERSION:-0.175.0}
REPO_URL=${REPO_URL:-https://github.com/propfuturesbot/playwright-course.git}
export DEBIAN_FRONTEND=noninteractive

sudo apt-get update -qq
sudo apt-get install -y -qq tesseract-ocr tesseract-ocr-eng build-essential cmake unzip jq git ffmpeg xvfb \
  python3-venv python3-pip python3-numpy curl ca-certificates fonts-noto-color-emoji >/dev/null
if ! command -v aws >/dev/null; then
  (cd /tmp && curl -sSLo awscliv2.zip https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip \
    && rm -rf aws && unzip -q awscliv2.zip && sudo ./aws/install >/dev/null && rm -rf aws awscliv2.zip)
fi

export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"
nvm install 22 >/dev/null && nvm alias default 22 >/dev/null && nvm use 22 >/dev/null
npm i -g "@openai/codex@$CODEX_VERSION" >/dev/null

# The course repo
[ -d ~/playwright-course/.git ] || git clone -q "$REPO_URL" ~/playwright-course
cd ~/playwright-course
npm ci --no-audit --no-fund >/dev/null
(cd app && npm ci --no-audit --no-fund >/dev/null && npm run build >/dev/null)
(cd course/video && npm ci --no-audit --no-fund >/dev/null && npx remotion browser ensure >/dev/null)
npx playwright install --with-deps chromium >/dev/null

# Keyframes bundle (no node_modules, no .env*: native modules are built here)
mkdir -p ~/keyframes
aws s3 sync "s3://$BUCKET/setup/keyframes/" ~/keyframes/ --only-show-errors
(cd ~/keyframes && npm ci --no-audit --no-fund >/dev/null)
# whisper.cpp + small.en model, fetched once the way engine/full-visual/scripts/where.py does it
(cd ~/keyframes/engine/full-visual/scripts && python3 -c "import where; print('whisper:', where.whisper_cli())")

# Codex skills
mkdir -p ~/.codex/skills
aws s3 sync "s3://$BUCKET/setup/codex-skills/" ~/.codex/skills/ --only-show-errors

# Codex config: the owner's model at the highest effort this CLI accepts, multi-agent on, no approvals, no sandbox
# (the machine is throwaway and Codex's sandbox kills Chrome).
EFFORT=${CODEX_EFFORT:-max}  # the API accepts none..xhigh and max; "max" is the owner's "Max"
cat > ~/.codex/config.toml <<EOF
model = "gpt-6.2-astra"
model_reasoning_effort = "$EFFORT"
approval_policy = "never"
sandbox_mode = "danger-full-access"

[features]
multi_agent_v2 = true

[projects."$HOME/keyframes"]
trust_level = "trusted"

[projects."$HOME/playwright-course"]
trust_level = "trusted"
EOF
chmod 600 ~/.codex/config.toml
echo "setup done: node $(node -v), codex $(codex --version), $(aws --version | cut -d' ' -f1), $(tesseract --version 2>&1 | head -1), $(ffmpeg -version | head -1 | cut -d' ' -f1-3)"
