#!/usr/bin/env python3
"""Cut one long voice take into an episode's lines, in the middle of the quietest gap between them (no credits).

  /root/VoiceStudio/.venv/bin/python tools/wtayw/cut_take.py EPISODE.json TAKE.mp3 --work WORK

Writes WORK/vo/<line>.wav with 0.35 s of silence at each end, and prints each line's pace.
Whisper times the words. A line whose words don't line up with the script is marked, so listen to it.
Optional per-line slowing in the episode JSON: "slow": 0.92 (never below 0.88; pitch is not changed).
"""
import argparse, difflib, glob, json, os, re, subprocess
import numpy as np
from faster_whisper import WhisperModel
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('episode'); ap.add_argument('take'); ap.add_argument('--work', required=True); a = ap.parse_args()
ep = json.load(open(a.episode)); SR = 44100; os.makedirs(a.work + '/vo', exist_ok=True)
words = lambda s: re.findall(r"[a-z0-9']+", s.lower().replace('’', "'"))
x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', a.take, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']), np.float32)
m = WhisperModel(glob.glob(os.path.expanduser('~/.cache/huggingface/hub/models--Systran--faster-whisper-small/snapshots/*'))[0], compute_type='int8')
H = [(w.start, w.end, q) for s in m.transcribe(a.take, language='en', word_timestamps=True)[0] for w in s.words for q in words(w.word)]
script = [(l['id'], q) for l in ep['lines'] for q in words(l['tts'])]
at = {}                                                     # script word -> heard word
for t, i1, i2, j1, j2 in difflib.SequenceMatcher(None, [q for _, q in script], [h[2] for h in H], autojunk=False).get_opcodes():
    if t == 'equal' or i2 - i1 == j2 - j1: at.update(zip(range(i1, i2), range(j1, j2)))
    if t != 'equal': print('differs: script', [q for _, q in script[i1:i2]], '/ heard', [h[2] for h in H[j1:j2]])
k = SR // 100; rms = np.sqrt((x[:len(x) // k * k].reshape(-1, k) ** 2).mean(1)); cuts = [0]; n = 0
for l in ep['lines'][:-1]:
    n += len(words(l['tts'])); p, q = H[at[n - 1]], H[at[n]]
    lo, hi = int((p[0] + p[1]) / 2 * 100), int((q[0] + q[1]) / 2 * 100); quiet = rms[lo:hi] < .01; best = (0, (lo + hi) // 2); s = None
    for i, z in enumerate(np.append(quiet, False)):         # longest quiet run between the two lines
        if z and s is None: s = i
        if not z and s is not None: best = max(best, (i - s, lo + (s + i) // 2)); s = None
    if best[0] < 8: print('SHORT PAUSE after line', l['id'], best[0] * 10, 'ms')
    cuts.append(best[1] * k)
cuts.append(len(x)); gain = .1 / np.sqrt((x[np.abs(x) > .01] ** 2).mean())
for l, c, d in zip(ep['lines'], cuts, cuts[1:]):
    y = x[c:d] * gain; on = np.flatnonzero(np.abs(y) > .008); y = y[max(0, on[0] - 1500):on[-1] + 4000]
    slow = max(.88, l.get('slow', 1)); f = 'adelay=350,apad=pad_dur=0.35' + (f',rubberband=tempo={slow}:formant=preserved' if slow < 1 else '')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f, f"{a.work}/vo/{l['id']}.wav"], input=y.astype(np.float32).tobytes(), check=True)
    z = y[:len(y) // k * k].reshape(-1, k); talk = (np.sqrt((z ** 2).mean(1)) > .012).sum() / 100 / slow
    print(l['id'], f"{len(y) / SR / slow:5.2f} s  {sum(len(re.findall('[aeiouy]+', q)) for q in words(l['tts'])) / talk:4.1f} syllables/s talking")
