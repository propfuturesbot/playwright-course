#!/usr/bin/env python3
"""Print when CourseSmith's photo intro card has gone (first time after `after` s that the picture stays dark).
   python3 cs-card-end.py explain.mp4 [after]"""
import subprocess, sys
src, after = sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else 0
fps, w, h = 10, 32, 18
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-t", "16", "-i", src, "-vf", f"fps={fps},scale={w}:{h},format=gray",
                      "-f", "rawvideo", "-"], capture_output=True).stdout
n = len(raw) // (w * h)
means = [sum(raw[i * w * h:(i + 1) * w * h]) / (w * h) for i in range(n)]
for i in range(n):
    t = i / fps
    if t >= after and all(m < 45 for m in means[i:i + 10]):
        print(f"{t + 0.4:.1f}")  # the card cross-fades out for ~0.4 s after it darkens
        break
else:
    print("not found")
