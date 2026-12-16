"""Score + paper foley + voice → out/mix.wav.  Run with the library's Python: "$LIB/.venv/bin/python" mix.py
Reads timeline.json (line starts), events.json (every pop, fold, turn and hit the page reports) and vo/<id>.wav.
Score: a curious 'detective' figure at 96 bpm in F major (pizzicato strings, walking pizz bass, glockenspiel, clarinet),
one state per section of the cue map in TREATMENT.md; music ducked under speech, voice compressed and about 10 dB above it."""
import os, sys, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio import sfx as X
from core.audio.pluck import pluck
SR = X.SR
TL = json.load(open(os.path.join(HERE, 'timeline.json'))); ST = TL['S']; DUR = TL['DUR']
EV = json.load(open(os.path.join(HERE, 'events.json')))['ev']
N = int((DUR + 1) * SR)

# ---------------- sections (same edges as main.js) ----------------
T0 = [ST['03'] - 1.7, ST['05'] - 1.7, ST['07'] - 1.7, ST['12'] - 1.7, ST['15'] - 1.7]
BPM = 96; B = 60 / BPM; BAR = 4 * B
SEC = [('A', 0.0, T0[0]), ('B', T0[0], T0[2]), ('C', T0[2], T0[3]), ('D', T0[3], T0[4]), ('E', T0[4], ST['16'] + .2), ('F', ST['16'] + .2, DUR - 1.2)]
PROG = [('F', ['F3', 'A3', 'C4'], ['F2', 'A2', 'C3', 'E2']), ('D', ['D3', 'F3', 'A3'], ['D2', 'F2', 'A2', 'C#2']),
        ('Bb', ['Bb2', 'D3', 'F3'], ['Bb1', 'D2', 'F2', 'A1']), ('C', ['C3', 'E3', 'G3'], ['C2', 'E2', 'G2', 'E2'])]
MOTIF = [('C5', 0, .5), ('A4', .5, .5), ('F4', 1, .5), ('A4', 1.5, .5), ('C5', 2, 1), ('D5', 3, .5), ('C5', 3.5, .5),
         ('Bb4', 4, .5), ('G4', 4.5, .5), ('E4', 5, .5), ('G4', 5.5, .5), ('C5', 6, 1.5)]
ev = []
S.seed(1)
for name, a, b in SEC:
    bar0 = int(np.ceil(a / BAR)); nb = int((b - bar0 * BAR) // BAR)
    for k in range(nb):
        t = (bar0 + k) * BAR; ch, tri, bass = PROG[(bar0 + k) % 4]
        # walking pizz bass on every beat (not in the opening hook)
        if name != 'A' or t > 2.5:
            for j, p in enumerate(bass): ev.append((t + j * B, 'contrabass_pizz', p, B * .9, .62 if j == 0 else .5, -.1))
        # pizzicato chord on 2 and 4
        for j in (1, 3): ev += [(t + j * B + i * .012, 'violins_pizz', S.name(S.midi(p) + 12), B * .7, .42, .25) for i, p in enumerate(tri)]
        if name == 'C':   # factory: busier, brushed-snare taps and a cello pulse
            for j in range(8): ev.append((t + j * B / 2, 'snare2', 'taps', .2, .22 + .08 * (j % 2 == 0), .1))
            ev.append((t, 'cellos_spic', tri[0], B * .8, .45, -.2)); ev.append((t + 2 * B, 'cellos_spic', tri[1], B * .8, .4, -.2))
        if name == 'B' and k % 4 in (0, 1):   # clarinet carries the story sections
            for p, s, d in MOTIF[:7] if k % 4 == 0 else MOTIF[7:]:
                ev.append((t + s * B - (0 if k % 4 == 0 else 4 * B), 'clarinet', S.name(S.midi(p) - 12), d * B * .95, .38, .15))
    # glockenspiel motif at the top of the kitchen, the answer and the end
    if name in ('A', 'E', 'F'):
        t = bar0 * BAR + (BAR if name == 'A' else 0)
        for p, s, d in MOTIF: ev.append((t + s * B, 'glockenspiel', S.name(S.midi(p) + 12), d * B, .3, .3))
# fun facts: a music-box sparkle on each "Fun fact!"
SPARK = [ST['12'], ST['13'], ST['14']]
# answer: strings hold under "Glass is made by melting sand…", resolving on "letting it cool"
ans = [L for L in TL['lines'] if L['id'] == '15'][0]
ev += [(ans['caps'][1][0], 'violins', 'A4', 4.5, .28, .2, .8), (ans['caps'][1][0], 'violas', 'F4', 4.5, .28, -.1, .8), (ans['caps'][1][0], 'cellos', 'C3', 4.5, .3, -.2, .8)]
ev += [(ans['caps'][3][0], 'violins', 'C5', 3.5, .3, .2, .8), (ans['caps'][3][0], 'violas', 'A4', 3.5, .3, -.1, .8), (ans['caps'][3][0], 'cellos', 'F2', 3.5, .34, -.2, .8)]
# end: final chord on the last bar
tend = DUR - 3.0
ev += [(tend, 'harp', p, 3, .5, 0) for p in ['F2', 'C3', 'F3', 'A3', 'C4', 'F4']] + [(tend, 'glockenspiel', 'F6', 3, .35, .3)]
ev = [e for e in ev if e[0] < DUR - .5]
music = S.render(ev, DUR + 1, master=False).astype(np.float64)
music = music[:N] if len(music) >= N else np.pad(music, ((0, N - len(music)), (0, 0)))
for t in SPARK:
    for i, p in enumerate(['C6', 'F6', 'A6', 'C7']): X.add(music, pluck('music_box', p, .9, .55), t - .05 + i * .07, .5, .2)
# stinger on the hook
X.add(music, S.hit('timpani', 2, .7), .55, .5); X.add(music, S.note('glockenspiel', 'C7', 1.2, .5), 1.6, .5)
music *= .55 / (np.sqrt(np.mean(music ** 2)) * 4 + 1e-9)       # rough level; final balance below

# ---------------- voice ----------------
voice = np.zeros(N)
speech = np.zeros(N)
for L in TL['lines']:
    x, sr = sf.read(os.path.join(HERE, 'vo', L['id'] + '.wav'), dtype='float64')
    if x.ndim > 1: x = x.mean(1)
    x = soxr.resample(x, sr, SR); s = int(L['t0'] * SR); e = min(N, s + len(x))
    voice[s:e] += x[:e - s]; speech[s:e] = 1
voice = X.hp(voice, 90); voice = X.compress(voice / (np.abs(voice).max() + 1e-9) * .9, thr=.22, ratio=3)
# ---------------- foley from the page's own events ----------------
fx = np.zeros((N, 2))
def P_(*xs):
    n = max(len(x) for x in xs); return sum(np.pad(x, (0, n - len(x))) for x in xs)
crink = lambda d=.12, v=1: X.norm(X.bp(X.noise(d), 2500, 9000) * X.env_exp(d, d / 4)) * v
for E in EV:
    t, k = E['t'], E['type']
    if t > DUR: continue
    pan = 0
    if k == 'pop': X.add(fx, P_(X.pop(.5), crink(.08, .35)), t, .28, pan)
    elif k == 'drop': X.add(fx, X.ding(.3), t + .1, .12, .2); X.add(fx, crink(.1, .3), t, .2)
    elif k == 'fold': X.add(fx, crink(.18, .4), t, .18, pan)
    elif k == 'swish': X.add(fx, P_(X.whoosh(.7, .9), crink(.5, .2)), t, .38)
    elif k == 'slam': X.add(fx, X.thump(1, 60), t, .7); X.add(fx, crink(.2, .5), t, .3)
    elif k == 'creak': X.add(fx, X.creak(.6), t, .25)
    elif k == 'tab': X.add(fx, X.click(1.2, .8), t, .35); X.add(fx, crink(.25, .4), t + .02, .3)
    elif k == 'thunder': X.add(fx, X.crash(1), t, .45); X.add(fx, X.rumble(2.2, 1), t + .05, .5)
    elif k == 'clink': X.add(fx, S.note('glass', 'C6', 1.5, .6), t, .4, .3); X.add(fx, X.ding(.6), t, .2, .3)
    elif k == 'sparkle': X.add(fx, pluck('music_box', 'E6', .8, .4), t, .25, .2)
# ambience beds: surf on the beach, furnace rumble in the factory, room tone everywhere
amb = np.zeros((N, 2))
room = X.lp(X.brown(DUR + 1), 400)[:N]; room = room / (np.abs(room).max() + 1e-9) * .02; amb[:, 0] += room; amb[:, 1] += room
def bed(a, b, sig, g):
    n0, n1 = int(a * SR), min(N, int(b * SR)); L = n1 - n0; w = np.minimum(1, np.minimum(np.arange(L), L - np.arange(L)) / (.6 * SR))
    s = sig(L / SR + .1)[:L]; s = s / (np.abs(s).max() + 1e-9) * g * w; amb[n0:n1, 0] += s; amb[n0:n1, 1] += s
bed(T0[0], T0[1], lambda d: X.bp(X.noise(d), 300, 1500) * (.6 + .4 * np.sin(2 * np.pi * .18 * X.t_(d))), .05)   # surf
bed(ST['09'] - .4, ST['10'] - .4, lambda d: X.lp(X.brown(d), 160), .09)                                         # furnace
# ---------------- balance ----------------
def rms(x, m): return np.sqrt(np.mean(x[m > 0] ** 2)) if (m > 0).any() else 1
from scipy.ndimage import uniform_filter1d
duck = uniform_filter1d(speech, int(.3 * SR)); duck = 1 - .45 * np.clip(duck * 1.5, 0, 1)
mus = music.mean(1)
g = rms(voice, speech) / (rms(mus, speech) * 10 ** (10 / 20) + 1e-9)      # music 10 dB under the voice in speech regions
music *= g * .8
out = music * duck[:, None] + fx + amb
out[:, 0] += voice; out[:, 1] += voice
out[:, 0] = X.limit(out[:, 0], .95); out[:, 1] = X.limit(out[:, 1], .95)
out /= np.abs(out).max() / .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), out.astype(np.float32), SR)
used = sorted({e[1] for e in ev} | {'glass', 'timpani', 'glockenspiel'})
open(os.path.join(HERE, 'out', 'instruments.txt'), 'w').write('\n'.join(used))
print('mix', out.shape[0] / SR, 's; instruments:', ', '.join(used))
