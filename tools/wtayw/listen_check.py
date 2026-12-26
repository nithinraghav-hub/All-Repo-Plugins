#!/usr/bin/env python3
"""Listening check: sends a clip's or film's SOUND to Google Gemini and lists what may be wrong, with times.

  python3 tools/wtayw/listen_check.py FILE [--script TEXT | --episode EPISODE.json [--line ID]] [--timeline WORK/timeline.json] [--model M]

With --timeline it listens to a puppet film a few lines at a time. Always use it for whole films: given 55 seconds
at once, Gemini missed a noise blast planted over the voice (tested 2026-12-26).

FILE is any audio or video; only its sound is sent. The Gemini key is saved as a network secret for
generativelanguage.googleapis.com and added by the proxy, so no key appears here.
Its answers are opinions and can be wrong: play each flagged moment before regenerating anything.
"""
import argparse, base64, json, re, subprocess, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
URL = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'
MODELS = ['gemini-3.5-flash', 'gemini-3.8-flash']     # not gemini-3.5-flash-lite: it missed obvious babble. gemini-4-neon needs a paid key
ASK = '''You are a strict but fair sound editor checking a short kids' science video or one voice line from it. The voice is AI-generated. Listen to the audio itself; do not guess from the script.
Report only problems you can actually hear:
- "pronunciation": a word said wrongly, slurred, garbled, stuttered, or extra babble or sounds that are not words
- "tone": delivery that clearly does not fit the meaning (flat joke, wrong stress, odd pause or rush)
- "balance": a sound effect or music that makes the voice hard to hear, or is startlingly loud
- "glitch": click, cut-off word, distortion, sudden jump in volume
Sound effects and music are intended, so do not report them just for being there. If nothing is wrong, return an empty list. Do not invent problems to be helpful.
Reply with JSON only: {"issues":[{"start":seconds,"end":seconds,"type":"pronunciation|tone|balance|glitch","severity":"must fix|worth a listen","words":"what is being said","problem":"one plain sentence"}],"overall":"one plain sentence"}'''

def ask(audio, script, model):
    text = ASK + (f'\n\nThe script it should match:\n{script}' if script else '')
    body = {'model': model, 'temperature': 0, 'reasoning_effort': 'low', 'messages': [{'role': 'user', 'content': [
        {'type': 'text', 'text': text}, {'type': 'input_audio', 'input_audio': {'data': audio, 'format': 'mp3'}}]}]}
    req = urllib.request.Request(URL, json.dumps(body).encode(), {'Content-Type': 'application/json'})
    r = json.load(urllib.request.urlopen(req, timeout=45))
    m = re.search(r'\{.*\}', r['choices'][0]['message']['content'], re.S)
    return json.loads(m.group(0)), r.get('usage', {})

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('file'); ap.add_argument('--script'); ap.add_argument('--episode'); ap.add_argument('--line')
    ap.add_argument('--timeline'); ap.add_argument('--model'); a = ap.parse_args()
    lines = json.load(open(a.episode))['lines'] if a.episode else []
    parts = [(None, None, a.script or '\n'.join(l['tts'] for l in lines if a.line in (None, l['id'])))]
    if a.timeline:
        tl = json.load(open(a.timeline))['lines']; parts = []
        for l in lines:                                      # group lines into pieces of up to about 9 seconds
            s, e = tl[l['id']]['start'], tl[l['id']]['end']
            if parts and e - parts[-1][0] <= 9: parts[-1] = (parts[-1][0], e, parts[-1][2] + '\n' + l['tts'])
            else: parts.append((s, e, l['tts']))
    def piece(p):
        s, e, script = p; cut = ['-ss', str(max(0, s - .1)), '-t', str(e - s + .3)] if s is not None else []
        mp3 = subprocess.check_output(['ffmpeg', '-v', 'error', *cut, '-i', a.file, '-vn', '-ac', '1', '-b:a', '128k', '-f', 'mp3', '-'])
        for model in ([a.model] if a.model else MODELS) * 2:
            try: return (*ask(base64.b64encode(mp3).decode(), script, model), model)
            except urllib.error.HTTPError as x: print(f'  {model}: HTTP {x.code}', file=sys.stderr); time.sleep(8 if x.code in (429, 503) else 0)
            except (ValueError, KeyError, OSError, AttributeError) as x: print(f'  {model}: {x!r}', file=sys.stderr)
    bad = missed = False
    with ThreadPoolExecutor(1) as pool: results = list(pool.map(piece, parts))
    for (s, e, _), r in zip(parts, results):
        name = f'{s:.1f}-{e:.1f}s' if s is not None else a.file; off = max(0, s - .1) if s is not None else 0
        if not r: print(name, ' NOT CHECKED: no answer from Gemini'); missed = True; continue
        res, use, model = r; print(f"{name}  [{model}, {use.get('total_tokens', '?')} tokens]  {'' if res['issues'] else 'nothing flagged. '}{res['overall']}")
        for x in res['issues']:
            print(f"   {x['start'] + off:.1f}-{x['end'] + off:.1f}s  {x['severity'].upper()}  {x['type']}: \"{x['words']}\": {x['problem']}"); bad |= x['severity'] == 'must fix'
    if missed: print('Some parts were NOT CHECKED: say so to the creator.')
    sys.exit(2 if missed else 1 if bad else 0)
main()
