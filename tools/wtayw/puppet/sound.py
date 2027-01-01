#!/usr/bin/env python3
"""Timing and sound for an animated puppet episode (no credits used).

  python3 sound.py timeline EPISODE_JSON --work WORK   -> WORK/timeline.json (line and caption times)
  python3 sound.py mix      EPISODE_JSON --work WORK   -> WORK/mix.wav (voice, effects, answer sound, music)

Needs WORK/vo/<line>.wav, WORK/music.wav, and VoiceStudio installed (its Whisper times every word) for the timeline.
Effects are listed in the episode JSON: "sfx": [["pop", "02", 1, 0.2, 0.5], ...]
(name, line, caption index, offset in seconds, volume).
"""
import argparse, difflib, json, os, re, subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter
from scipy.ndimage import minimum_filter1d, uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__))
ANSWER = os.path.join(HERE, '../../../brand/wait-they-asked-you-what/sounds/answer-C-bloop-bell.wav')
SR = 44100
VS_PY = '/root/VoiceStudio/.venv/bin/python'      # has faster-whisper and the small model
CLEAN = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,'
         'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.1,areverse,'
         'silenceremove=stop_periods=-1:stop_duration=0.45:stop_threshold=-40dB:stop_silence=0.42')
ap = argparse.ArgumentParser()
ap.add_argument('cmd', choices=['timeline', 'mix']); ap.add_argument('episode'); ap.add_argument('--work', required=True)
a = ap.parse_args(); ep = json.load(open(a.episode)); W = a.work
words = lambda s: re.findall(r"[a-z0-9']+", s.lower().replace('’', "'"))

def load(p):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'])
    return np.frombuffer(raw, np.float32).astype(float)

HEAR = """import sys, json, re, glob, os
from faster_whisper import WhisperModel
m = WhisperModel(glob.glob(os.path.expanduser('~/.cache/huggingface/hub/models--Systran--faster-whisper-small/snapshots/*'))[0], compute_type='int8'); out = {}
for i in sys.argv[2:]:
    out[i] = [(round(w.start, 3), _) for s in m.transcribe(sys.argv[1] % i, language='en', word_timestamps=True)[0] for w in s.words for _ in re.findall(r"[a-z0-9']+", w.word.lower().replace('\u2019', "'"))]
print(json.dumps(out))"""

def timeline():
    os.makedirs(f'{W}/vo/clean', exist_ok=True); t = 0; lines = {}; caps = []
    for ln in ep['lines']:
        src, dst = f"{W}/vo/{ln['id']}.wav", f"{W}/vo/clean/{ln['id']}.wav"
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', CLEAN + f",atempo={ep.get('voice_tempo', 1)}", '-ar', str(SR), '-ac', '1', dst], check=True)
    heard = json.loads(subprocess.check_output([VS_PY, '-c', HEAR, f'{W}/vo/clean/%s.wav'] + [l['id'] for l in ep['lines']]))
    for ln in ep['lines']:
        dst = f"{W}/vo/clean/{ln['id']}.wav"
        dur = len(load(dst)) / SR; t += ln['gap']
        # a measured start time for every spoken word, matched letter by letter so "butterside" still lines up with "butter side"
        letters = [t0 for t0, w in heard[ln['id']] for _ in w]; spoken = ''.join(w for _, w in heard[ln['id']]); script = ''.join(words(' '.join(ln['captions'])))
        where = {x: b.b + x - b.a for b in difflib.SequenceMatcher(None, script, spoken, autojunk=False).get_matching_blocks() for x in range(b.a, b.a + b.size)}
        n = 0; starts = []
        for c in ln['captions']:
            k = next((q for q in range(n, len(script)) if q in where), None)
            starts.append(0.0 if n == 0 else letters[where[k]] if k is not None else dur); n += len(''.join(words(c)))
        if script != spoken: print('note: heard differently on line', ln['id'], '-', spoken)
        lines[ln['id']] = dict(start=t, end=t + dur, cues=[round(t + s, 3) for s in starts])
        for i, c in enumerate(ln['captions']):
            end = t + (starts[i + 1] if i + 1 < len(starts) else dur + .2)
            caps.append(dict(start=round(t + starts[i], 3), end=round(end, 3), text=c, answer='answer_from' in ln and i >= ln['answer_from']))
        t += dur
    tl = dict(total=round(t + ep['tail'], 3), lines=lines, captions=caps)
    json.dump(tl, open(f'{W}/timeline.json', 'w'), indent=1); print('total', tl['total'])
    for c in caps: print(f"{c['start']:6.2f} {c['text']}")

rng = np.random.default_rng(5)
def T(d): return np.arange(int(d * SR)) / SR
def noise(d, lo, hi):
    b, g = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); x = lfilter(b, g, rng.standard_normal(int(d * SR))); return x / np.abs(x).max()
def sweep(d, f0, f1): x = T(d); f = f0 * (f1 / f0) ** (x / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def fx(name):
    if name == 'pop': x = T(.12); return sweep(.12, 380, 1100) * np.exp(-x * 30)
    if name == 'unpop': x = T(.12); return sweep(.12, 1000, 300) * np.exp(-x * 28)
    if name == 'squish': x = T(.32); return (sweep(.32, 260, 120) * .7 + noise(.32, 300, 1400) * .35 * (1 + np.sin(x * 160)) / 2) * np.sin(np.pi * x / .32)
    if name == 'whoosh': x = T(.38); return noise(.38, 500, 3200) * np.sin(np.pi * x / .38) ** 2 * .7
    if name == 'slide': x = T(.3); return noise(.3, 1500, 5000) * np.sin(np.pi * x / .3) ** 2 * .45
    if name == 'click': x = T(.09); y = noise(.09, 1800, 7000) * np.exp(-x * 90); y[int(.045 * SR):] += .7 * y[:len(y) - int(.045 * SR)]; return y
    if name == 'boing': x = T(.7); return np.sin(2 * np.pi * (190 * x + 6 * np.sin(2 * np.pi * 9 * x) * np.exp(-x * 4))) * np.exp(-x * 5)
    if name == 'ding': x = T(.9); return (np.sin(2 * np.pi * 1318 * x) + .5 * np.sin(2 * np.pi * 2637 * x)) * np.exp(-x * 6) * .6
    if name == 'crunch':
        y = np.zeros(int(.42 * SR))
        for s in (0, .06, .1, .19, .25, .31):
            n = noise(.07, 900, 6000) * np.exp(-T(.07) * 60); i = int(s * SR); y[i:i + len(n)] += n * rng.uniform(.5, 1)
        return y
    if name == 'scratch': x = T(.36); return noise(.36, 700, 4500) * np.abs(np.sin(2 * np.pi * 5 * x ** 1.3)) * np.exp(-x * 3)
    if name == 'ghost': x = T(.75); return np.sin(2 * np.pi * np.cumsum(520 + 160 * np.sin(np.pi * x / .75) + 14 * np.sin(2 * np.pi * 7 * x)) / SR) * np.sin(np.pi * x / .75) * .6
    if name == 'tick': x = T(.05); return np.sin(2 * np.pi * 900 * x) * np.exp(-x * 90)
    if name == 'slip': x = T(.7); return sweep(.7, 1500, 420) * np.sin(np.pi * x / .7) ** .6 * .4
    if name == 'splat': x = T(.3); return sweep(.3, 170, 60) * np.exp(-x * 16) + noise(.3, 250, 2200) * np.exp(-x * 22) * .8
    if name == 'slap': x = T(.16); return noise(.16, 700, 6000) * np.exp(-x * 45) + sweep(.16, 240, 90) * np.exp(-x * 30) * .6
    if name == 'ratchet':
        y = np.zeros(int(.95 * SR))
        for j in range(14): i = int((j * .065) * SR); n = noise(.04, 1200, 6000) * np.exp(-T(.04) * 120); y[i:i + len(n)] += n * .7
        return y
    if name == 'trombone':
        y = np.concatenate([np.sin(2 * np.pi * f * T(d) + v * np.sin(2 * np.pi * 6 * T(d))) * np.minimum(1, np.minimum(T(d) * 30, (d - T(d)) * 20)) for f, d, v in ((233, .24, 0), (208, .6, .8))]); return np.tanh(y * 2) * .45
    if name == 'flush': x = T(1.5); return noise(1.5, 180, 1800) * np.minimum(1, x * 9) * np.exp(-np.maximum(0, x - .45) * 2.6) * (.8 + .2 * np.sin(2 * np.pi * 7 * x))
    if name in ('glug', 'trickle'):                      # water: rising bubble notes, big and slow or small and quick
        big = name == 'glug'; y = np.zeros(int(.9 * SR)); d = .13 if big else .05
        for s in (np.arange(4) * .19 if big else np.sort(rng.uniform(0, .82, 16))):
            f = rng.uniform(170, 240) if big else rng.uniform(700, 1500); n = sweep(d, f, f * 1.8) * np.sin(np.pi * T(d) / d); i = int(s * SR); y[i:i + len(n)] += n * (.8 if big else .3)
        return y
    if name == 'scritch':                                # feather or brush: three quick light strokes
        y = np.zeros(int(.5 * SR))
        for j in range(3): n = noise(.13, 2500, 8000) * np.sin(np.pi * T(.13) / .13) ** 2; i = int(j * .16 * SR); y[i:i + len(n)] += n * .55
        return y
    if name == 'servo': x = T(.45); return (np.sign(sweep(.45, 210, 420)) * .25 + sweep(.45, 840, 1680) * .3) * np.sin(np.pi * x / .45) ** .5
    if name == 'slidedown': x = T(.9); return sweep(.9, 1250, 260) * np.sin(np.pi * x / .9) ** .4 * .45
    if name == 'slideup': x = T(.5); return sweep(.5, 320, 1300) * np.sin(np.pi * x / .5) ** .4 * .45
    if name == 'yawn': x = T(1.0); f = 210 + 120 * np.sin(np.pi * x / 1.0) - 60 * x; return (np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(4 * np.pi * np.cumsum(f) / SR) + .1 * noise(1.0, 400, 1500)) * np.sin(np.pi * x) * .5
    if name == 'giggle':                                 # a toy-like tee-hee: six short falling chirps
        y = np.zeros(int(.9 * SR))
        for j in range(6): d = .09; f = 760 - 45 * j + 90 * (j % 2); n = (sweep(d, f * 1.15, f * .85) + .35 * sweep(d, f * 2.3, f * 1.7)) * np.sin(np.pi * T(d) / d); i = int(j * .135 * SR); y[i:i + len(n)] += n * .5
        return y
    if name == 'alarm': x = T(.7); return np.sign(np.sin(2 * np.pi * np.where((x * 7).astype(int) % 2, 660, 880) * x)) * .28 * np.minimum(1, (.7 - x) * 15)
    if name == 'gulp': return np.concatenate([sweep(.13, 420, 150) * np.sin(np.pi * T(.13) / .13), np.zeros(int(.04 * SR)), sweep(.16, 160, 520) * np.sin(np.pi * T(.16) / .16)]) * .9
    if name == 'rumble': x = T(1.3); f = 125 + 45 * np.sin(2 * np.pi * 2.1 * x) + 25 * np.sin(2 * np.pi * 5.3 * x); p = 2 * np.pi * np.cumsum(f) / SR; return np.tanh(2 * (np.sin(p) + .6 * np.sin(2 * p) + .3 * np.sin(3 * p))) * (.6 + .4 * np.sin(2 * np.pi * 17 * x)) * np.sin(np.pi * x / 1.3) ** .7 * .6
    if name == 'snip':                                   # scissors: a slide and a click, twice
        y = np.zeros(int(.36 * SR))
        for s in (0, .17): n = noise(.07, 3000, 9000) * np.linspace(.2, 1, int(.07 * SR)) * .5; i = int(s * SR); y[i:i + len(n)] += n; n = noise(.05, 2000, 8000) * np.exp(-T(.05) * 110); i = int((s + .07) * SR); y[i:i + len(n)] += n
        return y
    if name == 'fizz': x = T(1.0); return noise(1.0, 4000, 11000) * (rng.random(len(x)) < .06) * np.sin(np.pi * x) ** .5 * 1.1 + noise(1.0, 5000, 11000) * np.sin(np.pi * x) * .15
    if name == 'plop': x = T(.3); return sweep(.3, 240, 720) * np.sin(np.pi * np.minimum(1, x / .14)) * .9 + noise(.3, 800, 4000) * np.exp(-np.abs(x - .15) * 30) * .25
    raise SystemExit('unknown effect ' + name)

def mix():
    tl = json.load(open(f'{W}/timeline.json')); N = int(tl['total'] * SR); out = np.zeros(N)
    def add(x, t, v):
        i = max(0, int(t * SR)); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * v
    for i, l in tl['lines'].items(): add(load(f'{W}/vo/clean/{i}.wav'), l['start'], 1)
    for n, line, cue, off, vol in ep.get('sfx', []): add(fx(n), tl['lines'][line]['cues'][cue] + off, vol * .5)
    ans = next((c['start'] for c in tl['captions'] if c['answer']), None)
    if ans: add(load(ANSWER), ans - .35, .35)
    m = load(f'{W}/music.wav'); m = np.tile(m, N // len(m) + 1)[:N]; f = int(1.2 * SR); m[-f:] *= np.linspace(1, .35, f)
    out += m * .13
    voice = np.zeros(N)
    for i, l in tl['lines'].items(): x = load(f'{W}/vo/clean/{i}.wav'); k = int(l['start'] * SR); x = x[:N - k]; voice[k:k + len(x)] += x
    # keep effects and music at least 8 dB under Benji while he talks; they stay at full volume in the gaps
    k = int(.02 * SR); n = N // k; env = lambda x: uniform_filter1d(np.sqrt((x[:n * k].reshape(n, k) ** 2).mean(1)), 15) + 1e-6      # 0.3 s loudness
    rest = out - voice; v = env(voice); talk = v > np.median(v[v > .01]) * .3
    gain = np.where(talk, np.minimum(1, 10 ** (-8 / 20) * v / env(rest)), 1); gain = uniform_filter1d(minimum_filter1d(gain, 7), 5)
    rest *= np.interp(np.arange(N), np.arange(n) * k + k / 2, gain); out = voice + rest
    gap = 20 * np.log10(v / env(rest))
    print(f'voice over effects and music while talking: median {np.median(gap[talk]):.0f} dB, closest {gap[talk].min():.0f} dB')
    low = np.append(talk & (gap < 6), False); run = 0
    for j, b in enumerate(low):                                                   # only stretches of 0.2 s or more; shorter ones are word edges
        if not b and run >= 10: print(f'  CLOSE {(j - run) * .02:.1f}-{j * .02:.1f}s: down to {gap[j - run:j].min():.0f} dB. Turn that effect down')
        run = run + 1 if b else 0
    out = np.tanh(out * 1.05) / 1.05
    wavfile.write(f'{W}/mix.wav', SR, (np.clip(out, -1, 1) * 32000).astype(np.int16)); print('mix ok', round(np.abs(out).max(), 2))
timeline() if a.cmd == 'timeline' else mix()
