"""Burned-in captions → subtitles_en.srt (the same chunks and times the picture shows)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); TL = json.load(open(os.path.join(H, 'timeline.json')))
f = lambda t: f"{int(t // 3600):02}:{int(t % 3600 // 60):02}:{int(t % 60):02},{int(round(t % 1 * 1000)) % 1000:03}"
out, n = [], 0
for L in TL['lines']:
    for i, (a, b, s) in enumerate(L['caps']):
        n += 1; out.append(f"{n}\n{f(a)} --> {f(b + (.25 if i == len(L['caps']) - 1 else 0))}\n{s}\n")
open(os.path.join(H, 'subtitles_en.srt'), 'w').write('\n'.join(out)); print(n, 'cues')
