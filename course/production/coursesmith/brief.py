"""Build a CourseSmith generate_lecture brief for one outline lecture (concept / interview lectures).
Usage: python3 brief.py 7.1   -> prints the instructions text."""
import re, sys, glob, pathlib
num = sys.argv[1]
root = pathlib.Path(__file__).resolve().parents[3]
text = "".join(open(p).read() for p in sorted(glob.glob(str(root / "outline/part-*.md"))))
m = re.search(rf"^#### {re.escape(num)} (.+?)\n(.*?)(?=^#### |^### |^## |\Z)", text, re.S | re.M)
title, body = m.group(1).strip(), m.group(2)
f = dict(re.findall(r"^- \*\*(.+?):\*\* (.*)$", body, re.M))
length = f.get("Type", "")
mins = re.search(r"(\d+) min", length)
out = f"""Lecture {num} "{title}" of the course "Playwright Test Automation: Basics to Mastery". About {mins.group(1) if mins else 5} minutes. Audience: testers and developers learning Playwright Test with TypeScript, from zero.

Goal: {f.get('Goal','')}
Why it matters: {f.get('Why','')}
Real example to build the explanation on: {f.get('Real example','')}
Analogy to use: {f.get('Analogy','')}
Story beat (Orderly is the course's practice online store for workspace gear, with a storefront and a back office): {f.get('Story beat','')}
"""
if f.get("Interview questions"):
    out += f"""Interview questions: {f['Interview questions']}
For each question: ask it out loud, a short pause for the learner to think, then a clear spoken answer in plain words, then one common wrong answer to avoid.
"""
if f.get("Sketchboard"):
    out += f"Sketchboard ideas: {f['Sketchboard']}\n"
if f.get("3D scene (Three.js)"):
    out += f"A depth scene idea for one MotionCraft scene (draw it as layered 2D with depth): {f['3D scene (Three.js)']}\n"
out += """
Facts: say only what Playwright's official docs (playwright.dev) state; no invented numbers, versions or claims about other tools. Close with a short recap and a spoken line pointing to the next lecture.

Tone: a person explaining to a colleague at their desk: contractions, short sentences, spoken transitions between scenes, no "in this lecture we will". Do NOT say "Thanks for watching": the closing card says it.

STRICT SCENE RULE FOR EVERY SCENE: No code, commands or code-like text anywhere. Any screen is blank or shows a single icon. Labels are plain English words only. Never draw code, terminals, editors, HTML tags or angle brackets, file names, method or function names, brackets, quotes, formulas or symbols like =>, >>, =, braces or semicolons. Draw people, objects, plain boxes, plain browser windows, arrows and short plain-word labels."""
print(out)
