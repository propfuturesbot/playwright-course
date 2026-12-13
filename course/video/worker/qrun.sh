#!/bin/bash
# Worker queue: runs lecture ids from ~/queue.txt in order, one at a time (worker.py --cs).
# Never rewrites queue.txt (appends from helpers are safe); finished ids go to ~/done.txt.
# Add ids with: echo 05-02 >> ~/queue.txt   (re-run one: remove it from ~/done.txt and append it again)
touch ~/queue.txt ~/done.txt
while true; do
  id=$(grep -vxF -f ~/done.txt ~/queue.txt | grep -v '^\s*$' | head -1 | tr -d '[:space:]')
  if [ -z "$id" ]; then sleep 10; continue; fi
  while pgrep -f "python3 .*worker.py" >/dev/null; do sleep 5; done
  cd ~/playwright-course && git checkout -q course/video/src/walks.ts && git pull --ff-only -q
  echo "$(date -u +%FT%TZ) start $id" >> ~/qrun.log
  ~/playwright-course/course/video/worker/run-lecture.sh "$id" --cs > ~/cs-$id.log 2>&1 < /dev/null
  echo "$(date -u +%FT%TZ) end $id $(tail -1 ~/cs-$id.log)" >> ~/qrun.log
  echo "$id" >> ~/done.txt
done
