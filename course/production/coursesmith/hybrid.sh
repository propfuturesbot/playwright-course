#!/bin/bash
# hybrid.sh SS-LL URL : CourseSmith explanation film + course/video/out/SS-LL-code.mp4 + the film's closing card
set -e
K=$1; U=$2; T=/private/tmp/claude-501/s/096860174973/scratchpad
$T/tools/cscheck.sh ${K}cs "$U" | head -14
S=$T/cs-${K}cs; cd $S
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 film.mp4)
FROM=$(python3 -c "print(max(0,$D-16))")
N0=$(grep -n "Thank you" ocr.txt | head -1 | cut -d: -f1); TY=$(python3 -c "print(($N0-1)*2)")
AT=$(ffmpeg -hide_banner -ss $FROM -i film.mp4 -af silencedetect=n=-32dB:d=0.25 -vn -f null - 2>&1 | python3 -c "
import sys,re
ty=$TY-$FROM; xs=re.findall(r'silence_start: ([0-9.]+)|silence_end: ([0-9.]+)',sys.stdin.read())
st=[float(a) for a,b in xs if a]; en=[float(b) for a,b in xs if b]
gaps=[(s,e) for s,e in zip(st,en) if e<=ty+0.3]
s,e=gaps[-1] if gaps else (ty-1,ty-1)
print(round($FROM+(s+e)/2,3), round($FROM+e-0.05,3))")
read AT CS <<< "$AT"; echo "part A ends $AT, closing from $CS of $D (Thank-you frame at $TY)"
ffmpeg -v error -y -i film.mp4 -t $(python3 -c "print($AT-0.03)") -c:v libx264 -preset fast -crf 18 -c:a aac -b:a 192k partA.mp4
ffmpeg -v error -y -ss $CS -i film.mp4 -vf fade=t=in:st=0:d=0.5 -c:v libx264 -preset fast -crf 18 -c:a aac -b:a 192k closing.mp4
ffmpeg -v error -y -ss 0.5 -i closing.mp4 -frames:v 1 -vf scale=480:-1 closing.png
cd ~/Documents/playwright-course/course/video && python3 tools/join.py -o $S/final.mp4 $S/partA.mp4 out/$K-code.mp4 $S/closing.mp4 2>&1 | tail -1
N="/Users/tejasvi/Library/Application Support/Claude/side-session-notes/local_d10e24e1-b4d9-484a-a6d2-43359aed86d9/up-$K"
rm -rf "$N"; mkdir -p "$N"; split -b 9000000 -d -a 2 $S/final.mp4 "$N/part-"
echo "sha $(shasum -a 256 $S/final.mp4 | cut -d' ' -f1)"; ls "$N" | tr '\n' ' '; echo
