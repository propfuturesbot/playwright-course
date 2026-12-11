#!/usr/bin/env python3
"""Join lecture parts into one upload file: plain ffmpeg concat with loudness matching.

    python3 tools/join.py -o out/07-02.mp4 pilots/07-02/part-a.mp4 out/07-02-code.mp4 pilots/07-02/part-d.mp4

Every input is re-encoded to the same format first (1920x1080, letterboxed if needed, 30 fps, H.264 yuv420p,
AAC 48 kHz stereo) with its loudness measured and set to -16 LUFS (two-pass loudnorm, true peak -1.5 dB).
A part with no audio, or a silent one, gets a silent track. Then the parts are joined with the concat demuxer
(no re-encode, no transitions). Prints each part's measured loudness and the result's.
"""
import argparse, json, re, subprocess, sys, tempfile
from pathlib import Path

TARGET = dict(I=-16.0, TP=-1.5, LRA=11.0)
VF = "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30"


def run(cmd):
    return subprocess.run(cmd, check=True, capture_output=True, text=True)


def has_audio(p: Path) -> bool:
    out = run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", str(p)]).stdout
    return bool(out.strip())


def measure(p: Path):
    """loudnorm first pass: the input's integrated loudness etc., or None if it is silent."""
    flt = f"loudnorm=I={TARGET['I']}:TP={TARGET['TP']}:LRA={TARGET['LRA']}:print_format=json"
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(p), "-vn", "-af", flt, "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    m = json.loads(re.findall(r"\{[^{}]*\}", err)[-1])
    return None if m["input_i"] in ("-inf", "inf") or float(m["input_i"]) < -70 else m


def normalize(src: Path, dst: Path):
    enc = ["-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", "30",
           "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart"]
    m = measure(src) if has_audio(src) else None
    if m is None:
        print(f"  {src.name}: no audio / silent -> silent track")
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
             "-map", "0:v:0", "-map", "1:a:0", "-shortest", "-vf", VF, *enc, str(dst)])
        return
    print(f"  {src.name}: {float(m['input_i']):.1f} LUFS -> {TARGET['I']:.0f}")
    af = (f"loudnorm=I={TARGET['I']}:TP={TARGET['TP']}:LRA={TARGET['LRA']}:measured_I={m['input_i']}:"
          f"measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:"
          f"offset={m['target_offset']}:linear=true,aresample=48000")
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-map", "0:v:0", "-map", "0:a:0", "-vf", VF, "-af", af, *enc, str(dst)])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("-o", "--out", required=True, type=Path)
    ap.add_argument("inputs", nargs="+", type=Path)
    a = ap.parse_args()
    for p in a.inputs:
        if not p.exists():
            sys.exit(f"join: missing {p}")
    a.out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        parts = []
        for i, p in enumerate(a.inputs):
            dst = Path(tmp) / f"part{i:02d}.mp4"
            normalize(p, dst)
            parts.append(dst)
        lst = Path(tmp) / "list.txt"
        lst.write_text("".join(f"file '{p}'\n" for p in parts))
        run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy",
             "-movflags", "+faststart", str(a.out)])
    m = measure(a.out)
    dur = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(a.out)]).stdout)
    print(f"joined {len(parts)} parts -> {a.out} ({dur:.1f} s, {'silent' if m is None else f'{float(m['input_i']):.1f} LUFS'})")


if __name__ == "__main__":
    main()
