#!/usr/bin/env bash
# Run this machine's queue: lecture ids, one per line ("#" comments allowed), from
#   s3://course-video-830749667050/queues/<instance-id>.txt
# one after another. Ids whose status.json in S3 says "done" are skipped. Stops cleanly (exit 75 / 76) when Codex
# hits a usage limit or its sign-in is invalid, so no further lecture is started on a dead account.
#
#   nohup ~/playwright-course/course/video/worker/run-queue.sh > ~/queue.log 2>&1 &
set -uo pipefail
BUCKET=${BUCKET:-course-video-830749667050}
export AWS_REGION=${AWS_REGION:-us-east-1}
HERE="$(cd "$(dirname "$0")" && pwd)"
TOKEN=$(curl -s -X PUT http://169.254.169.254/latest/api/token -H "X-aws-ec2-metadata-token-ttl-seconds: 60")
IID=${INSTANCE_ID:-$(curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/instance-id)}
QUEUE=$(mktemp)
trap 'rm -f "$QUEUE"' EXIT
if ! aws s3 cp "s3://$BUCKET/queues/$IID.txt" "$QUEUE" --only-show-errors; then
  echo "queue: no s3://$BUCKET/queues/$IID.txt"; exit 1
fi
echo "queue $IID: $(grep -cvE '^\s*(#|$)' "$QUEUE") lectures"
while read -r raw; do
  id=$(echo "${raw%%#*}" | tr -d '[:space:]')
  [ -z "$id" ] && continue
  state=$(aws s3 cp "s3://$BUCKET/lectures/$id/status.json" - 2>/dev/null | python3 -c 'import json,sys; print(json.load(sys.stdin).get("state",""))' 2>/dev/null || true)
  if [ "$state" = "done" ]; then echo "queue: $id already done, skipped"; continue; fi
  echo "queue: $id start $(date -u +%FT%TZ)"
  "$HERE/run-lecture.sh" "$id" ${WORKER_FLAGS:-} < /dev/null
  rc=$?
  echo "queue: $id exit $rc $(date -u +%FT%TZ)"
  case $rc in
    75) echo "queue: Codex usage limit, stopping"; exit 75 ;;
    76) echo "queue: Codex sign-in invalid or expired, stopping"; exit 76 ;;
  esac
done < "$QUEUE"
echo "queue: finished"
