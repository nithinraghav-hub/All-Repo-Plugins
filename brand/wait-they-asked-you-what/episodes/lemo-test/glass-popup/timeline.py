"""One timeline for picture, captions, score and mix: python3 timeline.py → timeline.json
Line starts come from the voice clip lengths (vo/dur.json) and the v2 gaps (+0.25 s, Kokoro trims silence)."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
EP = os.path.join(HERE, '../../001-how-is-glass-made.json')
ep = json.load(open(EP)); dur = json.load(open(os.path.join(HERE, 'vo/dur.json')))
EXTRA = {'02': .6, '03': 1.2, '05': 1.2, '07': 1.2, '08': .5, '12': 1.2, '15': 1.4, '16': .8}   # room for page turns / tab pulls
t = .45; lines = []
for L in ep['lines']:
    i = L['id']; t += EXTRA.get(i, 0)
    d = dur[i]; caps = L['captions']; n = sum(len(c) for c in caps); parts = []; c0 = t
    for c in caps:
        c1 = c0 + d * len(c) / n; parts.append([round(c0, 3), round(c1, 3), c]); c0 = c1
    lines.append({'id': i, 't0': round(t, 3), 't1': round(t + d, 3), 'caps': parts})
    t += d + L['gap'] + .25
DUR = round(lines[-1]['t1'] + 3.2, 2)
S = {L['id']: L['t0'] for L in lines}
json.dump({'DUR': DUR, 'lines': lines, 'S': S}, open(os.path.join(HERE, 'timeline.json'), 'w'), indent=1)
print('DUR', DUR); [print(L['id'], L['t0'], L['t1']) for L in lines]
