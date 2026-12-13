#!/usr/bin/env python3
"""Build (and render) the IDE coding segment of a lecture from its spec file.

    cd course/video
    python3 tools/codewalk.py 07-02                     # walk.json + src/walks.ts (needs every clip and capture)
    python3 tools/codewalk.py 07-02 --render            # ...and render out/07-02-code.mp4, then --check
    python3 tools/codewalk.py 07-02 --preview --render --out /path/preview.mp4
                                                        # layout preview: 3 s silent steps for missing clips,
                                                        # "pending" frames for missing captures
    python3 tools/codewalk.py 07-02 --check             # walk.json code == the repo file, byte for byte

    npm run render -- 07-02                             # same as --render

Input: lectures/<id>-code/spec.json:
  file        name shown in the tab;  code_from: the repo file (path from the repo root), never retyped
  voice       folder of narration clips (path from course/video), one <step id>.mp3 per step (made elsewhere)
  narration   optional narration json ({"lines": [{"id", "text"}]}): every step id must be in it
  shots       default stills beside the editor ([] = the editor gets the full width)
  runs        {name: {video, terminal, cmd}}: the real capture of a run (paths from course/video)
  steps       type / explain / method / edit / run / step / remember / outro (see src/scenes/CodeWalk.tsx)
              run:  {"kind": "run", "run": "<name>", "continue": true?, "zoom": [...]?}
                    the whole browser recording at real size (never cropped) with the terminal below (VISUAL-PLAN 1b)
              step: {"kind": "step", "run": "<name>", "focus": [a, b], "at": <s into the recording>?, "freeze": true?,
                     "zoom": [...]?}  the IDE with the current line lit and the browser beside it, both fully visible
              beat: "<name>" on a run/step whose recording is a tool-UI capture (captures/capture.config.ts): "at" = that
                    beat's start second, read from capture-marks.json next to the run's video
              zoom: [{"at": <s into the step>, "rect": [x, y, w, h] in recording pixels, "hold": 2.5, "ease": 0.6}]
                    a camera move: full browser -> zoom in to rect -> hold -> back out to the full browser;
                    ease >= 0.6 s, hold >= 2.5 s, and on a fresh run step at >= 1.5 s (after the command has typed)

Timing: each step lasts its clip plus a short pause (GAP in CodeWalk.tsx); a typing step is stretched if its
text cannot type in the first 55% of the step at the course pace (`cps`, default 20; see build()).
--preview renders silent.
Media are copied into public/<id>/ (Remotion only serves public/).
"""
import hashlib, json, math, re, shutil, subprocess, sys
from pathlib import Path

VIDEO = Path(__file__).resolve().parents[1]
ROOT = VIDEO.parents[1]  # repo root (course/video -> course -> repo)
FPS, GAP = 30, 0.35
PLACEHOLDER = 3.0  # seconds per step when its clip is missing (preview only)


def die(msg):
    sys.exit(f"codewalk: {msg}")


def duration(p: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                         capture_output=True, text=True, check=True).stdout
    return float(out)


def frames_of(p: Path) -> int:
    return int(math.floor(duration(p) * FPS))


def size_of(p: Path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(p)],
                         capture_output=True, text=True, check=True).stdout.strip().split(",")
    return int(out[0]), int(out[1])


ZOOM_EASE, ZOOM_HOLD = 0.8, 2.5  # gentle camera: 0.8 s in, hold 2.5 s, 0.8 s out
MAX_ZOOM = 1.8  # owner, 2026-12-11: go easy on zooming; never closer than 1.8x
MAX_ZOOMS_PER_STEP = 1
TYPED = 1.5  # a run step types its command line first (frames 18-40 of the step); zoom only after that


def check_zoom(sid, step, shot, d):
    """Zoom keys: inside the recording, inside the step, one at a time, slow enough to read, and on a fresh run
    only after the terminal's command line has finished typing."""
    vw, vh = shot.get("vw", 1280), shot.get("vh", 720)
    end = -1.0
    if len(step.get("zoom", [])) > MAX_ZOOMS_PER_STEP:
        die(f"{sid}: at most {MAX_ZOOMS_PER_STEP} zoom per step; most steps need none")
    for z in step.get("zoom", []):
        x, y, w, h = z["rect"]
        if not (0 <= x and 0 <= y and w > 0 and h > 0 and x + w <= vw and y + h <= vh):
            die(f"{sid}: zoom rect {z['rect']} is outside the {vw}x{vh} recording")
        if min(vw / w, vh / h) > MAX_ZOOM:
            die(f"{sid}: zoom rect {z['rect']} is too close (more than {MAX_ZOOM}x); keep plenty of page around the element")
        e = z.setdefault("ease", ZOOM_EASE)
        z.setdefault("hold", ZOOM_HOLD)
        if e < ZOOM_EASE or z["hold"] < ZOOM_HOLD:
            die(f"{sid}: zoom at {z['at']} s is too fast: ease must be >= {ZOOM_EASE} s and hold >= {ZOOM_HOLD} s")
        if step["kind"] == "run" and not step.get("continue") and z["at"] < TYPED:
            die(f"{sid}: zoom at {z['at']} s starts while the command is still typing: start at >= {TYPED} s")
        if z["at"] < end:
            die(f"{sid}: zoom at {z['at']} s starts before the previous zoom is back out ({end:.2f} s)")
        end = z["at"] + 2 * e + z["hold"]
        if end > d + GAP + 1e-6:
            die(f"{sid}: zoom at {z['at']} s ends at {end:.2f} s, after the step ({d:.2f} s): the camera must be back on the full browser")


def step_frames(d: float) -> int:
    return math.ceil((d + GAP) * FPS)


def parse_terminal(text: str) -> list:
    out = []
    for raw in re.sub(r"\x1b\[[0-9;]*[A-Za-z]", "", text).rstrip("\n").split("\n"):
        tone = "plain"
        if raw.startswith("$ "):
            pass  # a later command typed in the same pane (captures write these)
        elif "✓" in raw:  # a passing test whose title has "failed" in it is still a pass
            tone = "ok"
        elif re.search(r"✘|✗|\bfailed\b|\bError\b", raw):
            tone = "bad"
        elif re.search(r"✓|\bpassed\b", raw):
            tone = "ok"
        out.append({"text": raw.rstrip(), "tone": tone})
    while out and not out[0]["text"]:
        out.pop(0)
    return out


def explorer(code_from: str, file: str) -> list:
    """Explorer lines from the real repo: top-level folders, the file's folder chain expanded, its siblings."""
    parts = Path(code_from).parts
    lines = [f"▾ {ROOT.name.upper()}"]
    top = sorted(p.name for p in ROOT.iterdir()
                 if p.is_dir() and not p.name.startswith(".") and p.name not in ("node_modules", "test-results", "playwright-report"))
    for name in top:
        if name != parts[0]:
            lines.append(f"  ▸ {name}")
            continue
        depth = 1
        for d in parts[:-1]:
            lines.append("  " * depth + f"▾ {d}")
            depth += 1
        folder = ROOT.joinpath(*parts[:-1])
        for sib in sorted(folder.iterdir()):
            if sib.is_file() and not sib.name.startswith("."):
                lines.append("  " * depth + "  " + sib.name)
    return lines


def check_marks(sid, step, lines):
    for m in step.get("marks", []):
        src = lines[m["line"] - 1] if 0 < m["line"] <= len(lines) else None
        if src is None or src.count(m["text"]) <= m.get("nth", 0):
            die(f"{sid}: mark {m['text']!r} is not a substring of line {m['line']}: {src!r}")
        if "note" in m and not 2 <= len(m["note"].split()) <= 6:
            die(f"{sid}: note {m['note']!r} must be 2-6 words")
        if "note" in m and step["kind"] == "method":
            die(f"{sid}: method steps show the hover instead of notes (notes would sit under it)")
    if "focus" in step:
        a, b = step["focus"]
        if not 1 <= a <= b <= len(lines):
            die(f"{sid}: focus {step['focus']} outside the file")


def build(lid: str, preview: bool) -> dict:
    work = VIDEO / "lectures" / f"{lid}-code"
    spec = json.loads((work / "spec.json").read_text())
    src = ROOT / spec["code_from"]
    code = src.read_bytes().decode("utf-8")  # exactly the repo file
    lines = code.split("\n")
    pub = VIDEO / "public" / lid
    shutil.rmtree(pub, ignore_errors=True)
    pub.mkdir(parents=True)

    texts = {}
    if spec.get("narration"):
        texts = {l["id"]: l["text"] for l in json.loads((VIDEO / spec["narration"]).read_text())["lines"]}
    voice = VIDEO / spec["voice"]
    missing, pending = [], []

    # Captures of each run, or "pending" placeholders.
    runs = {}
    for name, r in spec.get("runs", {}).items():
        vid, term = VIDEO / r["video"], VIDEO / r["terminal"]
        entry = {"shot": {"label": "BROWSER"}, "terminal": None, "pending": Path(r["terminal"]).name}
        if r.get("url"):
            entry["shot"]["url"] = r["url"]
        if vid.exists():
            dst = pub / "run" / f"{name}{vid.suffix}"
            dst.parent.mkdir(exist_ok=True)
            shutil.copyfile(vid, dst)
            vw, vh = size_of(vid)
            entry["shot"].update(video=f"{lid}/run/{dst.name}", frames=frames_of(vid), vw=vw, vh=vh)
        else:
            entry["shot"]["pending"] = Path(r["video"]).name
            pending.append(r["video"])
        if term.exists():
            entry["terminal"] = parse_terminal(term.read_text())
        else:
            pending.append(r["terminal"])
        runs[name] = entry

    steps, cur_lines, run_pos = [], lines, {}
    shown = 0
    for s in spec["steps"]:
        sid = s["id"]
        if texts and sid not in texts:
            die(f"{sid}: no narration line with this id in {spec['narration']}")
        st = {k: v for k, v in s.items() if k not in ("edit", "run", "continue", "cps", "say", "beat")}
        clip = voice / f"{sid}.mp3"
        if clip.exists():
            dst = pub / "voice" / clip.name
            dst.parent.mkdir(exist_ok=True)
            shutil.copyfile(clip, dst)
            if not preview:  # a layout preview is silent
                st["audio"] = f"{lid}/voice/{clip.name}"
            d = duration(clip)
        else:
            missing.append(str(clip.relative_to(VIDEO)))
            d = PLACEHOLDER
        if "edit" in s:
            old, new = s["edit"]
            joined = "\n".join(cur_lines)
            if joined.count(old) != 1:
                die(f"{sid}: edit text must occur exactly once")
            cur_lines = joined.replace(old, new).split("\n")
            st["code"] = "\n".join(cur_lines)
        check_marks(sid, s, cur_lines)
        if s.get("showLines", 0) > len(cur_lines):
            die(f"{sid}: showLines {s['showLines']} > {len(cur_lines)} lines")
        if s["kind"] == "type":
            a, b = s.get("typeFrom", shown), s["showLines"]
            chars = len("\n".join(cur_lines[a:b]))
            # Never rush the typing (same pace as the Mobilewright course): `cps` 20 by default, raise it for boilerplate.
            d = max(d, chars / s.get("cps", 20) / 0.55 * 0.6 + 0.8)
        if s.get("showLines"):
            shown = s["showLines"]
        st["duration"] = round(d, 3)
        if s["kind"] in ("run", "step"):
            # run: the full browser at real size with the terminal.  step: the IDE (focus = current line) and the
            # browser side by side; `at` = seconds into the recording, `freeze` = hold that frame (a paused test).
            r = runs.get(s.get("run", "")) or die(f"{sid}: no runs entry {s.get('run')!r}")
            if s["kind"] == "step" and "focus" not in s:
                die(f"{sid}: a step needs focus [first, last] = the line(s) being executed")
            if s["kind"] == "step" and s.get("marks"):
                die(f"{sid}: a step shows the current line lit (focus), not marks: put marks on a type or explain step")
            shot = dict(r["shot"])
            if "beat" in s:
                # A tool-UI capture (course/video/captures) saves each beat's start second next to its run.mp4.
                marks_file = VIDEO / Path(spec["runs"][s["run"]]["video"]).parent / "capture-marks.json"
                marks = json.loads(marks_file.read_text()) if marks_file.exists() else {}
                if s["beat"] in marks:
                    m = marks[s["beat"]]
                    if isinstance(m, dict):  # {"test", "at"}: seconds into that test's video; add its start in run.mp4
                        idx = json.loads((marks_file.parent / "run-index.json").read_text())["tests"]
                        t = next((x for x in idx if x["test"] == m["test"]), None) or die(f"{sid}: no test {m['test']!r} in run-index.json")
                        m = round(t["start"] + m["at"], 2)
                    s = dict(s, at=m)
                elif not preview:
                    die(f"{sid}: beat {s['beat']!r} is not in {marks_file.relative_to(VIDEO)}")
            if "at" in s:
                start = round(s["at"] * FPS)
            else:
                start = run_pos.get(s["run"], 0) if s.get("continue") else 0
            if "video" in shot:
                if start >= shot["frames"]:
                    if s.get("continue"):
                        # A short recording (a quick test): the continuing step holds its last frame.
                        start = max(0, shot["frames"] - 1)
                        shot["freeze"] = True
                    else:
                        die(f"{sid}: starts at frame {start}, after the recording ends ({shot['frames']} frames)")
                shot["startFrom"] = start
                if s.get("freeze"):
                    shot["freeze"] = True
            check_zoom(sid, s, shot, d)
            st["shots"] = [shot]
            st["run"] = {"terminal": r["terminal"], "pending": r["pending"]}
            if s.get("continue"):
                st["run"]["continued"] = True
            run_pos[s["run"]] = start + (0 if s.get("freeze") else step_frames(d))
        elif s.get("zoom"):
            die(f"{sid}: zoom keys only work on run and step steps (the browser recording)")
        steps.append(st)

    pkg = json.loads((ROOT / "package.json").read_text())
    pw = pkg.get("devDependencies", {}).get("@playwright/test")
    walk = {
        "title": lid,
        "file": spec["file"],
        "project": ROOT.name,
        "status": f"Playwright {pw}" if pw else None,
        "code_from": spec["code_from"],
        "code_sha256": hashlib.sha256(code.encode()).hexdigest(),
        "code": code,
        "tree": spec.get("tree") or explorer(spec["code_from"], spec["file"]),
        "shots": spec.get("shots", []),
        "steps": steps,
        "preview": bool(missing or pending),
    }
    for k in ("language", "music", "musicVolume"):
        if k in spec:
            walk[k] = spec[k]
    if walk.get("music"):
        m = VIDEO / walk["music"]
        dst = pub / "music" / m.name
        dst.parent.mkdir(exist_ok=True)
        shutil.copyfile(m, dst)
        walk["music"] = f"{lid}/music/{m.name}"
    (work / "walk.json").write_text(json.dumps(walk, indent=1, ensure_ascii=False) + "\n")

    built = sorted(p.parent.name[: -len("-code")] for p in (VIDEO / "lectures").glob("*-code/walk.json"))
    ident = lambda b: "w" + re.sub(r"\W", "_", b)
    out = ["// Generated by tools/codewalk.py. Do not edit.", "import type { Walk } from './scenes/CodeWalk';"]
    out += [f"import {ident(b)} from '../lectures/{b}-code/walk.json';" for b in built]
    out += ["", "export const walks: { id: string; walk: Walk }[] = ["]
    out += [f"  {{ id: '{b}', walk: {ident(b)} as unknown as Walk }}," for b in built]
    out += ["];", ""]
    (VIDEO / "src" / "walks.ts").write_text("\n".join(out))

    total = sum(step_frames(s["duration"]) for s in steps) / FPS + 1
    print(f"{lid}: {len(steps)} steps, {total:.1f} s")
    for m in missing:
        print(f"  missing clip (3 s silent placeholder): {m}")
    for p in pending:
        print(f"  pending capture: {p}")
    if (missing or pending) and not preview:
        die("clips or captures are missing: pass --preview for a layout preview; the final render needs them all")
    return walk


def check(lid: str) -> bool:
    walk = json.loads((VIDEO / "lectures" / f"{lid}-code" / "walk.json").read_text())
    repo = (ROOT / walk["code_from"]).read_bytes()
    drew = walk["code"].encode("utf-8")
    same = repo == drew
    print(f"check {lid}: walk.json code {'==' if same else '!='} {walk['code_from']} "
          f"({len(drew)} vs {len(repo)} bytes, sha256 {hashlib.sha256(drew).hexdigest()[:12]} vs {hashlib.sha256(repo).hexdigest()[:12]})")
    return same


def render(lid: str, out: Path):
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["npx", "remotion", "render", "src/index.ts", f"Code{lid}", str(out), "--concurrency=6"], cwd=VIDEO, check=True)
    print("rendered", out)


if __name__ == "__main__":
    args = sys.argv[1:]
    ids = [a for a in args if not a.startswith("--") and (args.index(a) == 0 or args[args.index(a) - 1] != "--out")]
    if not ids:
        die("usage: codewalk.py <id> [--preview] [--render] [--out file.mp4] [--check]")
    lid = ids[0]
    if args == [lid, "--check"] or args == ["--check", lid]:
        sys.exit(0 if check(lid) else 1)
    preview = "--preview" in args
    build(lid, preview)
    if not check(lid):
        die("walk.json code differs from the repo file")
    if "--render" in args:
        out = Path(args[args.index("--out") + 1]) if "--out" in args else VIDEO / "out" / f"{lid}-code{'-preview' if preview else ''}.mp4"
        render(lid, out)
        if not check(lid):
            die("walk.json code differs from the repo file after the render")
