#!/bin/bash
# Worker queue: runs lecture ids from ~/queue.txt top to bottom, one at a time (worker.py --cs).
# Add ids with: echo 05-02 >> ~/queue.txt
touch ~/queue.txt
while true; do
  id=$(head -1 ~/queue.txt | tr -d '[:space:]')
  if [ -z "$id" ]; then sleep 10; continue; fi
  while pgrep -f "python3 .*worker.py" >/dev/null; do sleep 5; done
  cd ~/playwright-course && git checkout -q course/video/src/walks.ts && git pull --ff-only -q
  echo "$(date -u +%FT%TZ) start $id" >> ~/qrun.log
  ~/playwright-course/course/video/worker/run-lecture.sh "$id" --cs > ~/cs-$id.log 2>&1 < /dev/null
  echo "$(date -u +%FT%TZ) end $id $(tail -1 ~/cs-$id.log)" >> ~/qrun.log
  sed -i '1d' ~/queue.txt
done
