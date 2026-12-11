#!/bin/bash
# hybrid.sh SS-LL URL : CourseSmith explanation film + course/video/out/SS-LL-code.mp4 + the film's closing card
set -e
K=$1; U=$2; T=/private/tmp/claude-501/s/096860174973/scratchpad
$T/tools/cscheck.sh ${K}cs "$U" | head -14
S=$T/cs-${K}cs; cd $S
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 film.mp4)
FROM=$(python3 -c "print(max(0,$D-16))")
TO=$(python3 -c "
import re
L=open('ocr.txt').read().splitlines()
o=[int(l[:3]) for l in L if 'open the editor' in l]; w=[int(l[:3]) for l in L if 'wrap on this' in l or 'Thank you' in l]
print((o[-1]-1)*2+1 if o else 0, (w[0]-1)*2+1 if w else 9999)")
read TOPEN TWRAP <<< "$TO"
AT=$(ffmpeg -hide_banner -ss $FROM -i film.mp4 -af silencedetect=n=-32dB:d=0.2 -vn -f null - 2>&1 | python3 -c "
import sys,re
xs=re.findall(r'silence_start: ([0-9.]+)|silence_end: ([0-9.]+)',sys.stdin.read())
st=[float(a)+$FROM for a,b in xs if a]; en=[float(b)+$FROM for a,b in xs if b]
g=[(s,e) for s,e in zip(st,en) if s>=$TOPEN-0.1 and e<=$TWRAP+0.3]
s,e=max(g,key=lambda x:x[1]-x[0]) if g else ($TWRAP-1,$TWRAP-1)
print(round((s+e)/2,3), round(e-0.05,3), 'gaps', len(g))")
echo "open-editor frame $TOPEN, wrap frame $TWRAP"
read AT CS _G NG <<< "$AT"; echo "part A ends $AT, closing from $CS of $D ($NG candidate gaps)"
ffmpeg -v error -y -i film.mp4 -t $(python3 -c "print($AT-0.03)") -c:v libx264 -preset fast -crf 18 -c:a aac -b:a 192k partA.mp4
ffmpeg -v error -y -ss $CS -i film.mp4 -vf fade=t=in:st=0:d=0.5 -c:v libx264 -preset fast -crf 18 -c:a aac -b:a 192k closing.mp4
ffmpeg -v error -y -ss 0.5 -i closing.mp4 -frames:v 1 -vf scale=480:-1 closing.png
cd ~/Documents/playwright-course/course/video && python3 tools/join.py -o $S/final.mp4 $S/partA.mp4 out/$K-code.mp4 $S/closing.mp4 2>&1 | tail -1
N="/Users/tejasvi/Library/Application Support/Claude/side-session-notes/local_d10e24e1-b4d9-484a-a6d2-43359aed86d9/up-$K"
rm -rf "$N"; mkdir -p "$N"; split -b 9000000 -d -a 2 $S/final.mp4 "$N/part-"
echo "sha $(shasum -a 256 $S/final.mp4 | cut -d' ' -f1)"; ls "$N" | tr '\n' ' '; echo
