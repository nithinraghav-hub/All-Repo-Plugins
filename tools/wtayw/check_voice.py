#!/usr/bin/env python3
"""Check an episode's voice clips before rendering.

Flags the problems we have actually hit:
  - TAIL: speech runs right up to the end of the clip. The voice model kept talking
    past the script (heard as gibberish in the first cut of episode 001).
  - PACE: words per second far from the narrator's norm (~3.3-4.3 for Benji),
    which usually means extra or missing words.
  - QUOTES: quotation marks in the text sent to the voice model (they caused garbling).
  - MISSING: no clip for a line.

Usage: python3 tools/wtayw/check_voice.py EPISODE_JSON --work WORKDIR
Exit code 1 if any line is flagged. Still listen to the final video: this is not a transcript check.
"""
import argparse, json, os, re, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument('episode')
ap.add_argument('--work', required=True)
args = ap.parse_args()
ep = json.load(open(args.episode))


def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))


bad = 0
for ln in ep['lines']:
    lid, text = ln['id'], ln['tts']
    f = os.path.join(args.work, 'vo', f'{lid}.wav')
    flags = []
    if re.search('["“”]', text):
        flags.append('QUOTES in tts text')
    if not os.path.exists(f):
        print(f'{lid}  MISSING {f}')
        bad += 1
        continue
    d = dur(f)
    out = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=n=-40dB:d=0.25', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    sil, s = [], None
    for l in out.splitlines():
        if 'silence_start' in l:
            s = float(l.split('silence_start: ')[1])
        elif 'silence_end' in l:
            sil.append((s, float(l.split('silence_end: ')[1].split()[0])))
    if s is not None and (not sil or sil[-1][0] != s):
        sil.append((s, d))                      # silence that runs to the end of the clip
    speech, cur = 0.0, 0.0
    for a, b in sil:
        speech += max(0, a - cur)
        cur = b
    speech += max(0, d - cur)
    last_end = sil[-1][1] if sil else 0
    trailing_silence = d - sil[-1][0] if sil and abs(last_end - d) < 0.12 else 0.0
    if trailing_silence < 0.15:
        flags.append(f'TAIL: speech runs to the end of the clip ({trailing_silence:.2f}s of silence)')
    words = len(re.findall(r"[A-Za-z0-9']+", text))
    wps = words / speech if speech else 0
    if not 2.0 <= wps <= 5.0:
        flags.append(f'PACE {wps:.1f} words/s')
    print(f"{lid}  {'OK ' if not flags else 'FIX'}  {d:5.1f}s  {wps:.1f} w/s  " + '; '.join(flags))
    bad += bool(flags)
print('all clear' if not bad else f'{bad} line(s) to regenerate')
sys.exit(1 if bad else 0)
