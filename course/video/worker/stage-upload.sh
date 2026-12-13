#!/bin/bash
# stage.sh <id>: download the worker film, print its report summary, make a 2x4 frame grid, split into upload parts.
id=$1; W=/private/tmp/claude-501/s/096860174973/scratchpad/up-$id; mkdir -p $W; cd $W
aws s3 cp s3://course-video-830749667050/lectures/$id/$id.mp4 film.mp4 --only-show-errors
aws s3 cp s3://course-video-830749667050/lectures/$id/check/REPORT.md - | grep -E "Result|FAIL|^Film|^- [0-9]"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 film.mp4)
A=$(aws s3 cp s3://course-video-830749667050/lectures/$id/check/report.json - | python3 -c "import json,sys;print(json.load(sys.stdin)['checks']['code_segment'][0])" 2>/dev/null || echo 60)
i=0; for t in 0.3 $(python3 -c "a=$A;print(' '.join(f'{a*f:.1f}' for f in (0.2,0.45,0.7,0.95)))") $(python3 -c "a=$A;d=$D;print(f'{a+5:.1f} {(a+d)/2:.1f} {d-1:.1f}')"); do ffmpeg -y -loglevel error -ss $t -i film.mp4 -frames:v 1 -vf scale=480:-1 f$i.png; i=$((i+1)); done
ffmpeg -y -loglevel error -i f0.png -i f1.png -i f2.png -i f3.png -filter_complex hstack=4 a.png
ffmpeg -y -loglevel error -i f4.png -i f5.png -i f6.png -i f7.png -filter_complex hstack=4 b.png
ffmpeg -y -loglevel error -i a.png -i b.png -filter_complex vstack grid.png
N="/Users/tejasvi/Library/Application Support/Claude/side-session-notes/local_d10e24e1-b4d9-484a-a6d2-43359aed86d9/up-${id}cs"; mkdir -p "$N"; rm -f "$N"/part-*; (cd "$N" && split -b 9000000 -d -a 2 $W/film.mp4 part-)
echo "sha $(shasum -a 256 film.mp4 | cut -c1-64) parts $(ls "$N" | tr '\n' ' ') grid $W/grid.png"
