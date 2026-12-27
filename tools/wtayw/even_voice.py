#!/usr/bin/env python3
"""Measure, and with --out even up, the speed, pitch and loudness of an episode's voice lines.

  even_voice.py EPISODE.json 'DIR/%s.wav'               report only
  even_voice.py EPISODE.json 'DIR/%s.wav' --out OUTDIR  write evened OUTDIR/<line>.wav, then report them

Lines are pulled to the episode's own median, not flattened: small differences are left as natural expression.
Limits keep the voice clean: speed changes by at most 15% slower / 22% faster, pitch by at most 2 semitones.
A line still outside the allowed spread afterwards is marked: record it again. Needs numpy, praat-parselmouth, ffmpeg with rubberband.
Exit code 1 if a line is marked. It can't judge tone or pronunciation.
"""
import argparse, json, os, re, subprocess, sys
import numpy as np, parselmouth
SR = 44100
KEEP_SPEED, KEEP_PITCH = .08, .6        # differences left alone: +-8% speed, +-0.6 semitone
BAD_SPEED, BAD_PITCH, BAD_DB = .20, 1.5, 1.5

def syllables(t):
    n = 0
    for w in re.findall(r"[a-z']+", t.lower()):
        c = len(re.findall(r'[aeiouy]+', w))
        n += max(1, c - (w.endswith('e') and c > 1 and not w.endswith(('le', 'ee'))))
    return n

def load(p):
    return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']), np.float32).astype(float)

def measure(x, text):
    """syllables per second of talking (pauses of 0.15 s or more left out), median pitch, loudness of the talking"""
    k = SR // 100; e = np.sqrt((x[:len(x) // k * k].reshape(-1, k) ** 2).mean(1)); on = e > e.max() * .04
    idx = np.where(on)[0]; talk = idx[-1] - idx[0] + 1; run = 0
    for v in on[idx[0]:idx[-1] + 1]:
        if v:
            if run >= 15: talk -= run
            run = 0
        else: run += 1
    f = parselmouth.Sound(x, SR).to_pitch_ac(None, 65, very_accurate=True, pitch_ceiling=320).selected_array['frequency']
    return np.array([syllables(text) / (talk / 100), np.median(f[f > 0]), 20 * np.log10(np.sqrt((e[on] ** 2).mean()))])

def report(ids, M, title):
    med = np.median(M, 0); bad = []; print(title)
    for i, (sp, hz, db) in zip(ids, M):
        st = 12 * np.log2(hz / med[1]); m = []
        if abs(sp / med[0] - 1) > BAD_SPEED: m.append('too fast' if sp > med[0] else 'too slow')
        if abs(st) > BAD_PITCH: m.append('pitch too high' if st > 0 else 'pitch too low')
        if abs(db - med[2]) > BAD_DB: m.append('too loud' if db > med[2] else 'too quiet')
        if m: bad.append(i)
        print(f'  {i}  {sp:.1f} syllables/s  {hz:.0f} Hz ({st:+.1f} st)  {db:.1f} dB  {", ".join(m)}')
    print('  speed %.1f to %.1f | pitch spread %.1f semitones | loudness spread %.1f dB' %
          (M[:, 0].min(), M[:, 0].max(), 12 * np.log2(M[:, 1].max() / M[:, 1].min()), np.ptp(M[:, 2])))
    return bad

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('episode'); ap.add_argument('lines'); ap.add_argument('--out'); a = ap.parse_args()
    L = json.load(open(a.episode))['lines']; ids = [l['id'] for l in L]
    M = np.array([measure(load(a.lines % l['id']), l['tts']) for l in L]); bad = report(ids, M, 'as recorded')
    if a.out:
        if os.path.abspath(a.out) == os.path.abspath(os.path.dirname(a.lines)): sys.exit('--out must be a different folder')
        os.makedirs(a.out, exist_ok=True); med = np.median(M, 0); N = []
        pull = lambda d, keep: np.sign(d) * max(0, abs(d) - keep / 2) if abs(d) > keep else 0.
        for l, (sp, hz, db) in zip(L, M):
            tempo = float(np.clip(np.exp(pull(np.log(med[0] / sp), KEEP_SPEED)), .85, 1.22))
            st = float(np.clip(pull(12 * np.log2(med[1] / hz), KEEP_PITCH), -2, 2)); q = f"{a.out}/{l['id']}.wav"
            af = f'apad=pad_dur=0.4,rubberband=tempo={tempo:.4f}:pitch={2 ** (st / 12):.5f}:formant=preserved:pitchq=quality,' if tempo != 1 or st else ''
            tmp = q + '.tmp.wav'                          # stretch first, then set the volume: rubberband changes the level
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.lines % l['id'], '-af', (af or 'apad=pad_dur=0.4,') + 'anull', '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_f32le', tmp], check=True)
            gain = med[2] - measure(load(tmp), l['tts'])[2]
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.95:level=0', '-ar', str(SR), '-c:a', 'pcm_s16le', q], check=True); os.remove(tmp)
            N.append(measure(load(q), l['tts'])); print(f"  {l['id']}: speed x{tempo:.2f}, pitch {st:+.1f} st, volume {med[2] - db:+.1f} dB")
        bad = report(ids, np.array(N), 'after evening')
    print('RECORD AGAIN: ' + ', '.join(bad) if bad else 'all lines even'); return bool(bad)
if __name__ == '__main__': sys.exit(main())
