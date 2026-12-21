#!/usr/bin/env python3
"""Transcribe each voice clip and compare it with the script line.

Needs a speech-to-text server with an OpenAI-style /v1/audio/transcriptions
endpoint. VoiceStudio's backend with Systran/faster-whisper-small installed
works (http://localhost:3900 by default).

  python3 tools/wtayw/transcript_check.py episodes/NNN-slug.json --work <work>

Reads <work>/vo/clean/<id>.wav if present (what the renderer used), else
<work>/vo/<id>.wav. Prints one row per line; MISMATCH rows need a listen.
Numbers spoken as words but transcribed as digits are not counted as errors.
"""
import argparse, difflib, json, os, re, subprocess, sys

NUM = {'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5',
       'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10'}


def words(s):
    s = s.lower().replace('…', ' ').replace('-', ' ')
    return re.sub(r"[^a-z0-9' ]+", ' ', s).split()


def digits_only(seq):
    """Collapse number words and digits so '1500' and 'fifteen hundred' compare equal."""
    out, numeric = [], set(NUM) | {'hundred', 'thousand', 'and', 'eleven', 'twelve',
        'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
        'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'}
    for w in seq:
        isnum = w.isdigit() or w in numeric
        if isnum and w != 'and':
            if not out or out[-1] != '#':
                out.append('#')
        elif w == 'and' and out and out[-1] == '#':
            continue
        else:
            out.append(w)
    return out


def transcribe(url, path, model):
    r = subprocess.run(['curl', '-s', '-m', '300', f'{url}/v1/audio/transcriptions',
                        '-F', f'file=@{path}', '-F', f'model={model}', '-F', 'language=en'],
                       capture_output=True, text=True)
    try:
        return json.loads(r.stdout)['text'].strip()
    except Exception:
        sys.exit(f'no transcript for {path}: is the speech-to-text server running at {url}? {r.stdout[:200]}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('episode')
    ap.add_argument('--work', required=True)
    ap.add_argument('--url', default='http://localhost:3900')
    ap.add_argument('--model', default='Systran/faster-whisper-small')
    a = ap.parse_args()
    ep = json.load(open(a.episode))
    bad = 0
    for ln in ep['lines']:
        clip = os.path.join(a.work, 'vo', 'clean', f"{ln['id']}.wav")
        if not os.path.exists(clip):
            clip = os.path.join(a.work, 'vo', f"{ln['id']}.wav")
        heard = transcribe(a.url, clip, a.model)
        x, y = digits_only(words(ln['tts'])), digits_only(words(heard))
        diffs = [(' '.join(x[i1:i2]) or '-', ' '.join(y[j1:j2]) or '-')
                 for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, x, y).get_opcodes() if op != 'equal']
        if diffs:
            bad += 1
            print(f"{ln['id']}  MISMATCH  " + '; '.join(f'script "{s}" / heard "{h}"' for s, h in diffs))
            print(f"    heard: {heard}")
        else:
            print(f"{ln['id']}  ok")
    print(f"\n{bad} line(s) to listen to." if bad else '\nAll lines match the script.')
    print('Speech recognition can mishear too: listen to each flagged line before regenerating it.')


if __name__ == '__main__':
    main()
