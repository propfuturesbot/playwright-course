#!/usr/bin/env python3
"""Verify one lesson folder the way a lecture needs it, safely from several agents at once.

    python3 course/tools/verify-lesson.py course/lessons/13-01-...           # run + lint + typecheck
    python3 course/tools/verify-lesson.py course/lessons/13-01-... --list    # list the tests only

Every lesson talks to Orderly on port 4100, and the repo config's webServer starts a fresh in-memory Orderly for
each run. So only one run may hold port 4100 at a time: this script takes an exclusive lock (/tmp/orderly-4100.lock)
for the whole run, waits for the port to be free, runs the lesson's tests on chromium, then the lesson checker and
the TypeScript check. Prints a short verdict line at the end: VERIFY PASS or VERIFY FAIL <reason>.
"""
import fcntl, socket, subprocess, sys, time
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
LOCK = Path("/tmp/orderly-4100.lock")


def port_busy() -> bool:
    with socket.socket() as s:
        s.settimeout(0.5)
        return s.connect_ex(("127.0.0.1", 4100)) == 0


def main() -> int:
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    folder = Path(sys.argv[1])
    folder = folder if folder.is_absolute() else REPO / folder
    if not folder.is_dir():
        sys.exit(f"no such lesson folder: {folder}")
    rel = folder.relative_to(REPO)
    list_only = "--list" in sys.argv
    with open(LOCK, "w") as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        for _ in range(60):  # a previous run's Orderly may take a moment to exit
            if not port_busy():
                break
            time.sleep(1)
        else:
            print("VERIFY FAIL port 4100 is held by another process (not a lesson run): stop it first")
            return 1
        cmd = ["npx", "playwright", "test", str(rel), "--project=chromium", "--reporter=list"]
        if list_only:
            cmd.append("--list")
        r = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True, env={**__import__("os").environ, "FORCE_COLOR": "0"})
    out = (r.stdout + r.stderr).replace(str(Path.home()), "~")
    print(out[-6000:])
    if r.returncode != 0:
        print(f"VERIFY FAIL tests (exit {r.returncode})")
        return 1
    if list_only:
        print("VERIFY PASS (list only)")
        return 0
    lint = subprocess.run(["node", "course/tools/check-lessons.mjs"], cwd=REPO, capture_output=True, text=True)
    mine = [l for l in (lint.stdout + lint.stderr).splitlines() if folder.name[:5] in l]
    if lint.returncode != 0 and any(("error" in l.lower() or "✗" in l or "fail" in l.lower()) for l in mine):
        print("\n".join(mine[-20:]))
        print("VERIFY FAIL lesson checker")
        return 1
    tsc = subprocess.run(["npx", "tsc", "--noEmit", "-p", "."], cwd=REPO, capture_output=True, text=True)
    errs = [l for l in tsc.stdout.splitlines() if str(rel) in l]
    if errs:
        print("\n".join(errs[:20]))
        print("VERIFY FAIL typecheck")
        return 1
    print("VERIFY PASS")
    return 0


if __name__ == "__main__":
    sys.exit(main())
