"""One timeline for the film: reads the narration from mahmoud-studio's manifest (real audio durations + word timings when the
voice has been recorded, estimates otherwise) and writes timeline.json (page + mix) and the subtitle cues."""
import json, os, re, sys
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STUDIO = os.environ.get('STUDIO', os.path.expanduser('~/mahmoud-studio'))
for cand in [STUDIO, os.path.join(HERE, '..', '..'), '/home/claude/repo']:
    if os.path.exists(os.path.join(cand, 'episodes/solo-003-paper-world/manifest.json')): STUDIO = cand; break
M = json.load(open(os.path.join(STUDIO, 'episodes/solo-003-paper-world/manifest.json'), encoding='utf-8'))
lines = [l for s in M['scenes'] for l in s['lines']]
LEAD, GAP, TAIL = 0.7, 0.35, 1.6
EXTRA = {'c0-6': 1.4, 'c0-7': 0.4, 'c0-12': 0.5}     # silence after «صار إشي غريب» (the lamp goes off), breaths
t, out = LEAD, []
for l in lines:
    a = l.get('audio') or {}
    d = (a.get('durationMs') or len(l['text']) * 72) / 1000
    words = [{'text': w['text'], 't': round(t + w['startMs'] / 1000, 3), 'e': round(t + w['endMs'] / 1000, 3)} for w in (l.get('words') or [])]
    if not words:
        ws = l['text'].split(); per = d / len(ws)
        words = [{'text': w, 't': round(t + i * per, 3), 'e': round(t + (i + .9) * per, 3)} for i, w in enumerate(ws)]
    out.append({'id': l['id'], 'text': l['text'], 'audio': a.get('file'), 't0': round(t, 3), 't1': round(t + d, 3), 'words': words})
    t += d + GAP + EXTRA.get(l['id'], 0)
DUR = round(t - GAP + TAIL, 3)
L = {o['id']: o for o in out}
def w(lid, needle, which='t'):          # time of the first word containing `needle` in line lid
    for x in L[lid]['words']:
        if needle in x['text']: return x[which]
    return L[lid]['t0']
HIT = {
 'locks': w('c0-1', 'قفل'), 'machine': L['c0-2']['t0'] + .3, 'once': w('c0-2', 'وحدة'), 'exposed': w('c0-3', 'مكشوف'),
 'icons': L['c0-3']['t0'], 'shutter': w('c0-4', 'سكّرت'), 'cables': w('c0-4', 'بيأمنه'), 'fear': L['c0-5']['t0'],
 'off': L['c0-6']['t1'] + .25, 'on': L['c0-7']['t0'] - .35, 'paper': w('c0-7', 'للورق'),
 'cash': w('c0-8', 'بالإيد'), 'letter': w('c0-8', 'بظرف'), 'notebook': w('c0-9', 'دفتر'), 'numbers': w('c0-10', 'أرقام'),
 'face': w('c0-11', 'وجهاً'), 'calm': L['c0-12']['t0'], 'imagine': L['c0-13']['t0'], 'newlock': w('c0-13', 'أقفال'),
 'q1': w('c0-14', 'تزعل'), 'q2': w('c0-14', 'ترتاح'), 'end': DUR - .9,
}
SHOTS = [['street', 0, 'cut'], ['desk', round(L['c0-8']['t0'] - .45, 3), 'dissolve'], ['street2', round(L['c0-9']['t0'] - .35, 3), 'dissolve'], ['room', round(L['c0-13']['t0'] - .5, 3), 'dissolve']]
# subtitle cues: split long lines at the punctuation nearest the middle (≤ ~34 chars per cue)
cues = []
for o in out:
    parts, txt = [], o['text']
    def split(s):
        if len(s) <= 34: return [s]
        mid = len(s) / 2; cands = [m.end() for m in re.finditer(r'[،,.؟…:]\s', s)]
        if not cands: cands = [m.start() for m in re.finditer(r'\s', s)]
        k = min(cands, key=lambda c: abs(c - mid)); return split(s[:k].strip()) + split(s[k:].strip())
    parts = split(txt); n = sum(len(p) for p in parts); t0 = o['t0']
    for p in parts:
        d = (o['t1'] - o['t0']) * len(p) / n
        cues.append({'t0': round(t0 - .1, 3), 't1': round(t0 + d + .25, 3), 'text': p}); t0 += d
for i in range(len(cues) - 1):
    cues[i]['t1'] = min(cues[i]['t1'], cues[i + 1]['t0'] - .02)
    if cues[i]['t1'] - cues[i]['t0'] < 1.8: cues[i]['t1'] = min(cues[i]['t0'] + 1.8, cues[i + 1]['t0'] - .02)
json.dump({'DUR': DUR, 'LINES': out, 'HIT': HIT, 'SHOTS': SHOTS, 'cues': cues, 'studio': STUDIO}, open(os.path.join(HERE, 'timeline.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump([{'t0': c['t0'], 't1': c['t1'], 'text': c['text']} for c in cues], open(os.path.join(HERE, 'cues.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print(f'DUR {DUR}s · {len(out)} lines · {len(cues)} cues · voice: {"real" if out[0]["audio"] else "estimated"}')
