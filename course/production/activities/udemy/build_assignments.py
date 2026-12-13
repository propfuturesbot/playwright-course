"""Build the Udemy assignment payload from each section's debug.md.

python3 course/production/activities/udemy/build_assignments.py  -> assignments_payload.json
"""
import glob, html, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    t = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', t)
    return t


def md(text):
    out, lines, i = [], text.strip('\n').split('\n'), 0
    while i < len(lines):
        ln = lines[i]
        if ln.startswith('```'):
            j = i + 1
            while j < len(lines) and not lines[j].startswith('```'):
                j += 1
            out.append('<pre>' + html.escape('\n'.join(lines[i + 1:j]), quote=False) + '</pre>')
            i = j + 1
            continue
        if re.match(r'\s*(\d+\.|[-*]) ', ln):
            tag = 'ol' if re.match(r'\s*\d+\.', ln) else 'ul'
            items = []
            while i < len(lines) and lines[i].strip():
                if re.match(r'\s*(\d+\.|[-*]) ', lines[i]):
                    items.append(re.sub(r'^\s*(\d+\.|[-*]) ', '', lines[i]))
                else:
                    items[-1] += ' ' + lines[i].strip()
                i += 1
            out.append(f'<{tag}>' + ''.join(f'<li>{inline(x)} </li>' for x in items) + f'</{tag}>')
            continue
        if not ln.strip():
            i += 1
            continue
        para = []
        while i < len(lines) and lines[i].strip() and not lines[i].startswith('```') \
                and not re.match(r'\s*(\d+\.|[-*]) ', lines[i]):
            para.append(lines[i].strip())
            i += 1
        out.append('<p>' + inline(' '.join(para)) + ' </p>')
    return ''.join(out)


def sections(text):
    parts = re.split(r'^## (.+)$', text, flags=re.M)
    return {parts[k].strip(): parts[k + 1] for k in range(1, len(parts), 2)}


def items(text):
    res = []
    for ln in text.strip().split('\n'):
        m = re.match(r'\s*\d+\. (.*)', ln)
        if m:
            res.append(m.group(1))
        elif res and ln.strip():
            res[-1] += ' ' + ln.strip()
    return res


payload = []
for d in sorted(glob.glob(os.path.join(ROOT, '[0-9][0-9]-*'))):
    name = os.path.basename(d)
    text = open(os.path.join(d, 'debug.md')).read()
    text = text.replace('cd ~/Documents/playwright-course', 'cd playwright-course  # your copy of the course repository')
    title = text.split('\n', 1)[0].lstrip('# ').strip()
    num, rest = title.split(':', 1)
    rest = rest.strip()
    if rest[0].islower() and not re.match(r'\w+\(', rest):
        rest = rest[0].upper() + rest[1:]
    title = f'{num}: {rest}'
    s = sections(text)
    if 'Not applicable' in s:
        continue
    situ = ' '.join(s['The situation'].split()).replace('`', '')
    desc = situ
    if len(desc) > 300:
        cut = desc[:298]
        desc = cut[:cut.rfind('. ') + 1] if '. ' in cut else cut.rstrip() + '…'
    instr = ('<h4>The situation</h4>' + md(s['The situation']) + '<h4>Your task</h4>' + md(s['Your task'])
             + '<h4>Broken test</h4>' + md(s['Broken test']) + '<h4>Hints</h4>' + md(s['Hints'])
             + f'<p>All files for this session are in the course repository under <code>course/production/activities/{name}/</code>: '
             + '<code>debug.md</code>, <code>debug/broken.spec.ts</code> and the shared <code>playwright.config.ts</code>. </p>')
    qs = [{'q': '<p>Find the bug and fix it. What was wrong, and which lines did you change? </p>',
           'a': md(s['Solution'])}]
    for q, a in zip(items(s['Questions']), items(s['Answers to the questions'])):
        qs.append({'q': '<p>' + inline(q) + ' </p>', 'a': '<p>' + inline(a) + ' </p>'})
    payload.append({'s': int(name[:2]), 'dir': name, 'title': title if len(title) <= 80 else title.replace('Debugging session', 'Debug'), 'desc': desc, 'instr': instr, 'qs': qs})

json.dump(payload, open(os.path.join(ROOT, 'udemy', 'assignments_payload.json'), 'w'), indent=1)
print(len(payload), 'assignments', sum(len(p['qs']) for p in payload), 'questions',
      max(len(p['title']) for p in payload), max(len(p['desc']) for p in payload))
