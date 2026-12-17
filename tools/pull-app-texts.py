#!/usr/bin/env python3
"""Copies teaching texts from the app into tools/app-texts.json, in English, Spanish and French, so the
guides say exactly what the app says. Run it after the app's texts change:

    python3 tools/pull-app-texts.py /path/to/timbao        then: node tools/build.js

It reads src/engine.js (instrument descriptions), src/shell.html (section notes, glossary) and the
translations in src/i18n/es.json and fr.json. A text with no translation stops the script."""
import json, re, sys, os

app = sys.argv[1]
eng = open(os.path.join(app, 'src/engine.js'), encoding='utf8').read()
shell = open(os.path.join(app, 'src/shell.html'), encoding='utf8').read()
tr = {l: json.load(open(os.path.join(app, f'src/i18n/{l}.json'), encoding='utf8'))['exact'] for l in ('es', 'fr')}

def unq(s):
    return s.replace("\\'", "'")

def three(en):
    en = unq(en)
    out = {'en': en}
    for l in ('es', 'fr'):
        if en not in tr[l]:
            sys.exit(f'No {l} translation for: {en[:70]}')
        out[l] = tr[l][en]
    return out

STR = r"'((?:[^'\\]|\\.)*)'"
inst = {}
for m in re.finditer(r"^  (\w+): \{ desc:" + STR + r", name:" + STR, eng, re.M):
    inst[m.group(1)] = {'name': three(m.group(3)), 'desc': three(m.group(2))}

sec = {}
block = shell[shell.index('const INFO = {'):shell.index('const DETAIL')]
for m in re.finditer(STR + r": \[" + STR + r",\s*" + STR + r",\s*" + STR + r",\s*" + STR + r"\]", block):
    sec[unq(m.group(1))] = {'name': three(m.group(1)), 'what': three(m.group(2)), 'listen': three(m.group(3)), 'dance': three(m.group(4)), 'next': three(m.group(5))}

gloss = {}
block = shell[shell.index('const GLOSS = ['):shell.index('const SOURCES')]
for m in re.finditer(r"\[" + STR + r",\s*" + STR + r"\]", block):
    gloss[unq(m.group(1))] = {'name': three(m.group(1)), 'text': three(m.group(2))}

timing = {}
for m in re.finditer(r"^  (on[12]): " + STR, eng, re.M):
    timing[m.group(1)] = three(m.group(2))

out = os.path.join(os.path.dirname(__file__), 'app-texts.json')
json.dump({'inst': inst, 'sec': sec, 'gloss': gloss, 'timing': timing}, open(out, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(f'{len(inst)} instruments, {len(sec)} sections, {len(gloss)} glossary entries, {len(timing)} timings -> {out}')
