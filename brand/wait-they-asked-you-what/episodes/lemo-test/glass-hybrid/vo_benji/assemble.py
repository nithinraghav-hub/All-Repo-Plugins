"""Benji takes → one clean voice file per script line.
python3 vo_benji/assemble.py   (needs numpy, soundfile, librosa)

For each clip (clips.json) there are two takes in takes/take_<2i+k>.wav. This script
 1. trims each take: drops breath blips < 0.15 s at the ends, caps every pause inside it at GAP_MAX s,
 2. speeds up any clip slower than MIN_WPS words/s (at most MAX_TEMPO, pitch kept),
    keeps the take with the wider pitch movement (scores.json, std of pitch in semitones),
    unless picks.json overrides it (edit that file after listening: {"03b": 1, ...}),
 3. joins the clips of a line with JOIN s between them → vo/<line>.wav, vo/dur.json,
    and vo/sub.json: where each clip starts inside its line (used to time the picture to the words),
 4. writes vo_benji/compare.wav: every clip, take A then take B, with a short beep between clips, for listening.
"""
import json, os, subprocess, tempfile, numpy as np, soundfile as sf, librosa
HERE = os.path.dirname(os.path.abspath(__file__)); EP = os.path.dirname(HERE)
SR = 48000; GAP_MAX = .42; JOIN = .26; PAD0, PAD1 = .04, .12
C = json.load(open(os.path.join(HERE, 'clips.json')))
SC = dict(json.load(open(os.path.join(HERE, 'scores.json'))))
PK = json.load(open(os.path.join(HERE, 'picks.json'))) if os.path.exists(os.path.join(HERE, 'picks.json')) else {}
AVOID = {('07', 1)}
MIN_WPS, MAX_TEMPO = 2.0, 1.12

def tempo(x, f):
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, 'a.wav'), os.path.join(d, 'b.wav'); sf.write(a, x.astype(np.float32), SR)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', a, '-af', f'atempo={f:.4f}', b], check=True)
        return sf.read(b, dtype='float64')[0]   # creaky low take (median 70 Hz)

def clean(path):
    y, sr = librosa.load(path, sr=SR, mono=True)
    iv = librosa.effects.split(y, top_db=38, frame_length=2048, hop_length=512)
    segs = []
    for s, e in iv:
        if segs and (s - segs[-1][1]) / SR < .25: segs[-1][1] = e
        else: segs.append([s, e])
    while len(segs) > 1 and (segs[-1][1] - segs[-1][0]) / SR < .15: segs.pop()
    while len(segs) > 1 and (segs[0][1] - segs[0][0]) / SR < .15: segs.pop(0)
    out = [np.zeros(int(PAD0 * SR))]
    for j, (s, e) in enumerate(segs):
        if j:
            gap = min((s - segs[j - 1][1]) / SR, GAP_MAX)
            a, b = segs[j - 1][1], s
            # keep the real room tone of the pause, shortened from the middle
            n = int(gap * SR); h = n // 2
            out.append(np.concatenate([y[a:a + h], y[b - (n - h):b]]) if b - a > n else y[a:b])
        out.append(y[s:e])
    out.append(np.zeros(int(PAD1 * SR)))
    x = np.concatenate(out)
    f = int(.006 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    return x

picks, lines, sub = {}, {}, {}
for i, (cid, line, text, d, *_ ) in enumerate(C):
    sc = SC[cid]
    # livelier take wins, but a take 25 % longer needs to be clearly livelier (+0.6 st) to win
    def val(k):
        if (cid, k) in AVOID: return -9
        other = sc[1 - k]; slow = max(0, sc[k]['speech'] / other['speech'] - 1.25)
        return sc[k]['sd'] - (0.6 if slow > 0 else 0) - 2 * slow
    best = max((0, 1), key=val)
    k = PK.get(cid, best); picks[cid] = k
    x = clean(os.path.join(HERE, 'takes', f'take_{2 * i + k}.wav'))
    wps = len(text.split()) / (len(x) / SR)
    if wps < MIN_WPS:   # gently tighten a dragging clip (ffmpeg atempo keeps the pitch)
        x = tempo(x, min(MAX_TEMPO, MIN_WPS / wps))
    L = lines.setdefault(line, [])
    off = sum(len(a) for a in L) / SR + (JOIN * len(L) if L else 0)
    sub.setdefault(line, []).append({'clip': cid, 't': round(off, 3), 'd': round(len(x) / SR, 3), 'text': text, 'take': k})
    L.append(x)
os.makedirs(os.path.join(EP, 'vo'), exist_ok=True); dur = {}
for line, parts in lines.items():
    gap = np.zeros(int(JOIN * SR)); y = parts[0]
    for p in parts[1:]: y = np.concatenate([y, gap, p])
    y = y / max(1e-9, np.abs(y).max()) * .89
    sf.write(os.path.join(EP, 'vo', line + '.wav'), y.astype(np.float32), SR); dur[line] = round(len(y) / SR, 3)
json.dump(dur, open(os.path.join(EP, 'vo', 'dur.json'), 'w'), indent=1)
json.dump(sub, open(os.path.join(EP, 'vo', 'sub.json'), 'w'), indent=1)
json.dump(picks, open(os.path.join(HERE, 'auto_picks.json'), 'w'), indent=1)
# listening file
beep = .15 * np.sin(2 * np.pi * 880 * np.arange(int(.08 * SR)) / SR)
seq = []
for i, (cid, *_ ) in enumerate(C):
    for k in (0, 1):
        seq += [clean(os.path.join(HERE, 'takes', f'take_{2 * i + k}.wav')), np.zeros(int(.5 * SR))]
    seq += [beep, np.zeros(int(.4 * SR))]
sf.write(os.path.join(HERE, 'compare.wav'), np.concatenate(seq).astype(np.float32), SR)
print('total speech', round(sum(dur.values()), 2), 's'); print(json.dumps(picks))
