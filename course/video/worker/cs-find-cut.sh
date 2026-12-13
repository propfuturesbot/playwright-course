#!/usr/bin/env bash
# Download a CourseSmith export and print where to trim it for worker.py --cs:
#   course/video/worker/cs-find-cut.sh <lecture id> "<video_url>" [workdir]
# Prints the first 16 s and last 25 s as timed words (whisper.cpp) plus the pauses near the end, so that
# start = just after CourseSmith's own intro card, cut = the pause after "Let's open the editor."
set -euo pipefail
id=$1; url=$2; W=${3:-${TMPDIR:-/tmp}/cs-$id}
MODEL=${WHISPER_MODEL:-$HOME/Documents/keyframes/models/ggml-small.en.bin}
mkdir -p "$W"; cd "$W"
curl -sSL --retry 3 -o explain.mp4 "$url"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 explain.mp4)
echo "duration $D"
ffmpeg -y -loglevel error -t 16 -i explain.mp4 -ar 16000 -ac 1 head.wav
S=$(python3 -c "print(max(0, $D - 25))")
ffmpeg -y -loglevel error -ss "$S" -i explain.mp4 -ar 16000 -ac 1 tail.wav
echo "== head"; whisper-cli -m "$MODEL" -f head.wav 2>/dev/null | grep -- '-->'
echo "== tail (add $S)"; whisper-cli -m "$MODEL" -f tail.wav 2>/dev/null | grep -- '-->'
echo "== pauses near the end (absolute s)"
ffmpeg -ss "$S" -i explain.mp4 -af silencedetect=n=-32dB:d=0.3 -f null - 2>&1 | grep -o 'silence_\(start\|end\): [0-9.]*' | awk -v s="$S" '{printf "%s %.2f\n", $1, $2 + s}'
ffmpeg -y -loglevel error -i explain.mp4 -vf "fps=1/3,scale=320:-1,tile=6x5" -frames:v 1 sheet.jpg
echo "sheet $W/sheet.jpg"
