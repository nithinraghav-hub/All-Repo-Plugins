"""One timeline for picture, captions, score and mix: python3 timeline.py → timeline.json
Line starts come from the voice clip lengths (vo/dur.json) and the v2 gaps.
Benji (hybrid build): each line is several clips (vo/sub.json). A caption starts where its words start: its place in the
line's text is found in the clip that holds it, then spread over that clip by characters. Picture cues use cap(), so they
land on the words too."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
EP = os.path.join(HERE, '../../001-how-is-glass-made.json')
ep = json.load(open(EP)); dur = json.load(open(os.path.join(HERE, 'vo/dur.json'))); sub = json.load(open(os.path.join(HERE, 'vo/sub.json')))
EXTRA = {'02': .6, '03': 1.2, '05': 1.2, '07': 1.2, '08': .5, '12': 1.2, '15': 1.4, '16': .8}   # room for page turns / tab pulls
t = .45; lines = []
for L in ep['lines']:
    i = L['id']; t += EXTRA.get(i, 0)
    d = dur[i]; caps = L['captions']; n = sum(len(c) for c in caps); parts = []
    clips = sub[i]; full = sum(len(c['text']) + 1 for c in clips)
    def at(frac):   # fraction of the line's characters → time inside the line
        ch = frac * full
        for c in clips:
            k = len(c['text']) + 1
            if ch <= k: return c['t'] + .05 + (c['d'] - .17) * ch / k
            ch -= k
        return d
    acc = 0
    for c in caps:
        c0 = t + (0 if acc == 0 else at(acc / n)); acc += len(c); c1 = t + (d if acc >= n else at(acc / n))
        parts.append([round(c0, 3), round(c1, 3), c])
    lines.append({'id': i, 't0': round(t, 3), 't1': round(t + d, 3), 'caps': parts})
    t += d + L['gap'] + .1
DUR = round(lines[-1]['t1'] + 3.2, 2)
S = {L['id']: L['t0'] for L in lines}
json.dump({'DUR': DUR, 'lines': lines, 'S': S}, open(os.path.join(HERE, 'timeline.json'), 'w'), indent=1)
print('DUR', DUR); [print(L['id'], L['t0'], L['t1']) for L in lines]
