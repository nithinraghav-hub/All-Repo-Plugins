#!/usr/bin/env python3
"""Render a "Wait, They Asked You What?" episode from its episode.json.

House style (Direction A, cut-paper case file): 1080x1920, 30 fps, one narrator,
captions on a torn-paper card ending at y=1520 (clear of the Reels/Shorts UI),
mustard label scraps top-left, paper-slide transitions with a soft swish, a quiet
music bed, title logo and end card, loudness normalised to about -14 LUFS.

Usage:
  python3 tools/wtayw/render_episode.py EPISODE_JSON --work WORKDIR [--format reels|youtube|facebook]
                                        [--preview] [--out OUT.mp4]

Formats (same voice, music, timing and captions):
  reels     1080x1920 (9:16)  Instagram Reels, YouTube Shorts, Facebook Reels (default)
  youtube   1920x1080 (16:9)  YouTube videos. Needs 16:9 scene images in "assets_dir_16x9".
  facebook  1080x1350 (4:5)   Facebook feed. Crops the 9:16 scene images.

WORKDIR holds the raw downloads that are not committed:
  WORKDIR/vo/<line id>.wav   one voice clip per line (as generated)
  WORKDIR/music.wav          the music bed (optional)
Scene images are read from the episode's assets folder (episode.json "assets_dir").
"""
import argparse, json, math, os, random, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
BRAND = os.path.join(REPO, 'brand', 'wait-they-asked-you-what')
SLAB = os.path.join(HERE, 'fonts', 'AlfaSlabOne.ttf')
NUN = os.path.join(HERE, 'fonts', 'Nunito.ttf')

FPS = 30
NAVY, TOMATO, MUSTARD, PAPER = (31, 42, 68), (229, 83, 61), (242, 179, 61), (246, 235, 217)
# per-format layout. cap_bottom: captions end here (on reels, below is under the app UI).
# crop_y: which part of a taller image stays in frame (0 top, 0.5 centre, 1 bottom).
LAYOUTS = {
    'reels': dict(size=(1080, 1920), cap_bottom=1520, cap_size=72, cap_maxw=890, cap_full=True, label=(20, 235),
                  title_logo=(640, 350), end_logo=(680, 850), button_y=1335, promise_y=1415, end_cap_y=215,
                  crop_y=0.5, title_crop_y=0.5, headline_y=330, suffix=''),
    'youtube': dict(size=(1920, 1080), cap_bottom=1035, cap_size=62, cap_maxw=1400, cap_full=False, label=(30, 30),
                    title_logo=(520, 430), title_logo_x=0.27, end_logo=(400, 285), button_y=610, promise_y=690, end_cap_y=None,
                    crop_y=0.5, title_crop_y=0.5, headline_y=60, suffix='-youtube', assets_key='assets_dir_16x9'),
    'facebook': dict(size=(1080, 1350), cap_bottom=1300, cap_size=64, cap_maxw=900, cap_full=True, label=(20, 30),
                     title_logo=(520, 330), end_logo=(500, 520), button_y=900, promise_y=980, end_cap_y=30,
                     crop_y=0.42, title_crop_y=0.0, headline_y=60, suffix='-facebook'),
}
TRANSITION = 0.32
MUSIC_VOLUME = 0.13
TAIL = 1.6
# The channel's answer sound plays just before the answer line, in every episode.
ANSWER_SOUND = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'brand',
                            'wait-they-asked-you-what', 'sounds', 'answer-C-bloop-bell.wav')
ANSWER_SOUND_VOLUME = 0.35
ANSWER_SOUND_LEAD = 0.35   # seconds before the answer caption appears
PROMISE = ['Big kid questions.', 'Short answers you can actually use.']
# trims lead/tail silence and shortens long pauses inside a line to ~0.42 s
VO_CLEAN = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,'
            'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.1,areverse,'
            'silenceremove=stop_periods=-1:stop_duration=0.45:stop_threshold=-40dB:stop_silence=0.42')

ap = argparse.ArgumentParser()
ap.add_argument('episode')
ap.add_argument('--work', required=True)
ap.add_argument('--format', choices=sorted(LAYOUTS), default='reels')
ap.add_argument('--preview', action='store_true')
ap.add_argument('--out')
args = ap.parse_args()

EP = json.load(open(args.episode))
EP_DIR = os.path.dirname(os.path.abspath(args.episode))
L = LAYOUTS[args.format]
W, H = L['size']
CAPTION_BOTTOM, LABEL_POS = L['cap_bottom'], L['label']
akey = L.get('assets_key', 'assets_dir')
if akey not in EP:
    sys.exit(f'{args.format} needs "{akey}" in the episode JSON (a folder of scene images at that aspect)')
ASSETS = os.path.join(EP_DIR, EP[akey])
WORK = os.path.abspath(args.work)
OUT = args.out or os.path.join(EP_DIR, f"{EP['id']}-{EP['slug']}{L['suffix']}.mp4")
PREVIEW = os.path.join(WORK, f"preview{L['suffix']}.jpg")


def nunito(size, weight=b'ExtraBold'):
    f = ImageFont.truetype(NUN, size)
    try:
        f.set_variation_by_name(weight)
    except Exception:
        pass
    return f


def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))


def pause_points(p):
    out = subprocess.run(['ffmpeg', '-i', p, '-af', 'silencedetect=n=-40dB:d=0.18', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    s, res = None, []
    for ln in out.splitlines():
        if 'silence_start' in ln:
            s = float(ln.split('silence_start: ')[1])
        elif 'silence_end' in ln and s is not None:
            res.append((s + float(ln.split('silence_end: ')[1].split()[0])) / 2)
    return res


# ---------------------------------------------------------------- timeline
os.makedirs(os.path.join(WORK, 'vo', 'clean'), exist_ok=True)
t, cues = 0.0, {}
for ln in EP['lines']:
    src = os.path.join(WORK, 'vo', f"{ln['id']}.wav")
    dst = os.path.join(WORK, 'vo', 'clean', f"{ln['id']}.wav")
    if not os.path.exists(src):
        sys.exit(f'missing voice clip {src}')
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        tempo = EP.get('voice_tempo')   # e.g. 1.12 to tighten a short Reel; pitch is kept
        af = VO_CLEAN + (f',atempo={tempo}' if tempo else '')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', af, '-ar', '44100', '-ac', '1', dst], check=True)
    t += ln.get('gap', 0.4)
    d = dur(dst)
    cues[ln['id']] = dict(start=t, dur=d, line=ln, pauses=pause_points(dst), file=dst)
    t += d
TOTAL = t + EP.get('tail', TAIL)

# caption chunks, timed by length and snapped to the nearest pause
CAPS = []
for lid, c in cues.items():
    chunks = c['line']['captions']
    ans_from = c['line'].get('answer_from')
    total = sum(len(x) for x in chunks)
    bounds, acc = [0.0], 0
    for x in chunks[:-1]:
        acc += len(x)
        est = c['dur'] * acc / total
        near = [s for s in c['pauses'] if abs(s - est) < 0.9 and s > bounds[-1] + 0.4]
        bounds.append(min(near, key=lambda s: abs(s - est)) if near else est)
    bounds.append(c['dur'])
    for i, x in enumerate(chunks):
        end = c['start'] + bounds[i + 1] + (0.25 if i == len(chunks) - 1 else 0)
        CAPS.append((c['start'] + bounds[i], end, x, ans_from is not None and i >= ans_from))

# the answer sound: set "answer_sound": null in the episode JSON to leave it out
ANSWER_T = next((cs for cs, ce, text, answer in CAPS if answer), None)
_snd = EP.get('answer_sound', ANSWER_SOUND)
ANSWER_FILE = (os.path.join(os.path.dirname(os.path.abspath(args.episode)), _snd)
               if _snd and not os.path.isabs(_snd) and _snd != ANSWER_SOUND else _snd)

SC = []
for s in EP['scenes']:
    start = 0.0 if s['cue'] == 'start' else cues[s['cue']]['start'] + s.get('offset', -0.2)
    SC.append(dict(s, t=max(0.0, start)))
SC_T = [s['t'] for s in SC] + [TOTAL]


# ---------------------------------------------------------------- drawing helpers
def shadowed(rgba, off=(8, 10), blur=10, alpha=110):
    pad = blur * 3
    w, h = rgba.size
    out = Image.new('RGBA', (w + pad * 2 + off[0], h + pad * 2 + off[1]), (0, 0, 0, 0))
    sh = Image.new('RGBA', rgba.size, (20, 20, 30, 0))
    sh.putalpha(rgba.getchannel('A').point(lambda a: a * alpha // 255))
    out.alpha_composite(sh, (pad + off[0], pad + off[1]))
    out = out.filter(ImageFilter.GaussianBlur(blur))
    out.alpha_composite(rgba, (pad, pad))
    return out


def torn_rect(w, h, fill, seed=1, jag=7):
    r = random.Random(seed)
    pts = [(x, r.randint(0, jag)) for x in range(0, w + 1, 18)]
    pts += [(w - r.randint(0, jag), y) for y in range(0, h + 1, 18)]
    pts += [(x, h - r.randint(0, jag)) for x in range(w, -1, -18)]
    pts += [(r.randint(0, jag), y) for y in range(h, -1, -18)]
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(im).polygon(pts, fill=fill)
    return im


def label_scrap(small, big, seed):
    f1, f2 = nunito(34, b'Black'), ImageFont.truetype(SLAB, 58)
    w = max(f1.getlength(small), f2.getlength(big)) + 70
    tag = torn_rect(int(w), 150, MUSTARD + (255,), seed)
    d = ImageDraw.Draw(tag)
    d.text((35, 20), small, font=f1, fill=TOMATO)
    d.text((35, 58), big, font=f2, fill=NAVY)
    return shadowed(tag.rotate(-3 if seed % 2 else 2.5, expand=True, resample=Image.BICUBIC))


def wrap(text, font, maxw):
    lines, cur = [], ''
    for wd in text.split():
        trial = (cur + ' ' + wd).strip()
        if font.getlength(trial) <= maxw or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = wd
    lines.append(cur)
    return lines


CAP_FONT, ANS_FONT = nunito(L['cap_size'], b'ExtraBold'), nunito(L['cap_size'] + 4, b'Black')
_cap_cache = {}


def caption_img(text, answer=False, dark=False):
    key = (text, answer, dark)
    if key in _cap_cache:
        return _cap_cache[key]
    font = ANS_FONT if answer else CAP_FONT
    lines = wrap(text, font, L['cap_maxw'])
    lh = int(font.size * 1.22)
    th = lh * len(lines)
    cw = W - 70 if L['cap_full'] else int(max(font.getlength(x) for x in lines)) + 140
    cx = (W - cw) // 2
    im = Image.new('RGBA', (W, th + 110), (0, 0, 0, 0))
    if dark:
        dw = min(1000, W - 80) if L['cap_full'] else cw
        im.alpha_composite(torn_rect(dw, th + 70, NAVY + (235,), seed=32, jag=6), ((W - dw) // 2, 30))
    else:
        card = torn_rect(cw, th + 70, PAPER + (244,), seed=len(text), jag=6)
        im.alpha_composite(shadowed(card, off=(4, 6), blur=8, alpha=90).crop((24, 24, 24 + cw + 10, 24 + th + 80)), (cx, 30))
    d = ImageDraw.Draw(im)
    y = 72
    for ln in lines:
        d.text(((W - font.getlength(ln)) / 2, y), ln, font=font, fill=TOMATO if answer else (PAPER if dark else NAVY))
        y += lh
    _cap_cache[key] = im
    return im


logo = Image.open(os.path.join(BRAND, 'A1-logo.png')).convert('RGB')


def logo_card(size, seed):
    lg = logo.resize((size, size), Image.LANCZOS).convert('RGBA')
    lg.putalpha(torn_rect(size, size, (255, 255, 255, 255), seed=seed, jag=10).getchannel('A'))
    return shadowed(lg, off=(10, 14), blur=14, alpha=120)


def button(text):
    f = ImageFont.truetype(SLAB, 56)
    b = torn_rect(int(f.getlength(text)) + 90, 120, TOMATO + (255,), seed=21, jag=6)
    ImageDraw.Draw(b).text((45, 24), text, font=f, fill=PAPER)
    return shadowed(b.rotate(-2, expand=True, resample=Image.BICUBIC))


def load_scene(name):
    im = Image.open(os.path.join(ASSETS, name)).convert('RGB')
    s = W * 1.06 / im.width
    return im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)


def headline_img(text):
    """The question in big type on a cream paper card, for the first frame (scene field "headline")."""
    font = nunito(104 if W < H else 92, b'Black')
    maxw = min(W - 160, 1300)
    lines = wrap(text.upper(), font, maxw)
    lh = int(font.size * 1.12)
    cw = int(max(font.getlength(x) for x in lines)) + 110
    card = torn_rect(cw, lh * len(lines) + 70, PAPER + (250,), seed=41, jag=8)
    d = ImageDraw.Draw(card)
    for i, ln in enumerate(lines):
        d.text(((cw - font.getlength(ln)) / 2, 30 + i * lh), ln, font=font, fill=NAVY)
    return shadowed(card.rotate(-1.5, expand=True, resample=Image.BICUBIC), off=(8, 12), blur=12, alpha=120)


HEADLINES = [headline_img(s['headline']) if s.get('headline') else None for s in SC]
IMGS = [load_scene(s['image']) for s in SC]
LABELS = [label_scrap(*s['label'], seed=i + 3) if s.get('label') else None for i, s in enumerate(SC)]
LOGO_TITLE, LOGO_END = logo_card(L['title_logo'][0], 11), logo_card(L['end_logo'][0], 12)
BTN = button('FOLLOW • LIKE • SUBSCRIBE')
PROMISE_FONT = nunito(42, b'Bold')
PANEL_PROMISE = torn_rect(820, 150, NAVY + (235,), seed=31, jag=6)


def ease_out(x):
    x = max(0.0, min(1.0, x))
    return 1 - (1 - x) ** 3


def back_out(x):
    x = max(0.0, min(1.0, x))
    return 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2


def pop(img, e):
    s = max(0.05, e)
    return img.resize((max(1, int(img.width * s)), max(1, int(img.height * s))), Image.BICUBIC)


def scene_frame(idx, lt, length):
    im = IMGS[idx]
    p = lt / max(length, 0.01)
    z = 1.0 + 0.05 * p if idx % 2 == 0 else 1.05 - 0.05 * p   # slow push in / out
    ch = min(im.width / z * H / W, im.height)
    cw = ch * W / H
    dx = (im.width - cw) * (0.5 + (0.35 if idx % 3 else -0.35) * (p - 0.5))
    cy = SC[idx].get('crop_y', {}).get(args.format)   # optional per-scene override, e.g. {"facebook": 0.2}
    if cy is None:
        cy = L['title_crop_y'] if SC[idx].get('role') == 'title' else L['crop_y']
    dy = (im.height - ch) * cy
    return im.transform((W, H), Image.EXTENT, (dx, dy, dx + cw, dy + ch), Image.BILINEAR).convert('RGBA')


SHADE = Image.new('RGBA', (W, 40), (0, 0, 0, 0))
for i in range(40):
    ImageDraw.Draw(SHADE).line([(0, i), (W, i)], fill=(20, 20, 30, int(90 * i / 40)))


def compose(tt):
    idx = max(i for i, s in enumerate(SC_T[:-1]) if s <= tt)
    st, en = SC_T[idx], SC_T[idx + 1]
    lt = tt - st
    fr = scene_frame(idx, lt, en - st)
    if idx > 0 and lt < TRANSITION:      # next sheet of paper slides up over the last
        pst, pen = SC_T[idx - 1], SC_T[idx]
        base = scene_frame(idx - 1, pen - pst + lt, pen - pst)
        y = int(H * (1 - ease_out(lt / TRANSITION)))
        if y > 40:
            base.alpha_composite(SHADE, (0, y - 40))
        base.paste(fr.crop((0, 0, W, H - y)), (0, y))
        fr = base
    role = SC[idx].get('role')
    if role == 'title':
        e = back_out(max(0, tt - 0.05) / 0.45)
        if e > 0.01:
            lg = pop(LOGO_TITLE, e)
            fr.alpha_composite(lg, (int(W * L.get('title_logo_x', 0.5) - lg.width / 2), int(L['title_logo'][1] - lg.height / 2)))
    if role == 'end':
        e = back_out(lt / 0.45)
        if e > 0.01:
            lg = pop(LOGO_END, e)
            fr.alpha_composite(lg, (int(W / 2 - lg.width / 2), int(L['end_logo'][1] - lg.height / 2)))
        e2 = back_out((lt - 1.4) / 0.4)
        if e2 > 0.01:
            b = pop(BTN, e2 * (1 + 0.03 * math.sin(max(0, lt - 1.8) * 6)))
            fr.alpha_composite(b, (int(W / 2 - b.width / 2), int(L['button_y'] - b.height / 2)))
        if lt > 0.8:
            py = L['promise_y']
            fr.alpha_composite(PANEL_PROMISE, (int(W / 2 - PANEL_PROMISE.width / 2), py))
            d = ImageDraw.Draw(fr)
            for i, ln in enumerate(PROMISE):
                d.text(((W - PROMISE_FONT.getlength(ln)) / 2, py + 25 + i * 56), ln, font=PROMISE_FONT, fill=PAPER)
    if HEADLINES[idx] is not None:       # shown from the very first frame, no pop-in
        hl = HEADLINES[idx]
        fr.alpha_composite(hl, (int(W / 2 - hl.width / 2), L['headline_y']))
    if LABELS[idx] is not None and lt > 0.25:
        fr.alpha_composite(pop(LABELS[idx], back_out((lt - 0.25) / 0.35)), LABEL_POS)
    for cs, ce, text, answer in CAPS:
        if cs - 0.05 <= tt < ce:
            dark = role == 'end'
            cap = caption_img(text, answer, dark)
            a = ease_out((tt - cs + 0.05) / 0.18)
            ybase = L['end_cap_y'] if dark and L['end_cap_y'] is not None else CAPTION_BOTTOM - cap.height
            fr.alpha_composite(cap, (0, int(ybase + 30 * (1 - a))))
            break
    return fr.convert('RGB')


# ---------------------------------------------------------------- audio
def build_audio(path):
    inputs, filt, mix = [], [], []
    for i, c in enumerate(cues.values()):
        ms = int(c['start'] * 1000)
        inputs += ['-i', c['file']]
        filt.append(f'[{i}:a]adelay={ms}|{ms},apad=whole_dur={TOTAL}[v{i}]')
        mix.append(f'[v{i}]')
    n = len(cues)
    inputs += ['-f', 'lavfi', '-t', str(TOTAL), '-i', 'anoisesrc=color=pink:amplitude=0.6:sample_rate=44100']
    expr = '+'.join(f'between(t,{s:.3f},{s + TRANSITION:.3f})*sin(PI*(t-{s:.3f})/{TRANSITION})' for s in SC_T[1:-1]) or '0'
    filt.append(f"[{n}:a]bandpass=f=2600:width_type=o:w=2,aeval='val(0)*0.12*({expr})':c=same[sw]")
    mix.append('[sw]')
    music = os.path.join(WORK, 'music.wav')
    if os.path.exists(music):
        inputs += ['-stream_loop', '-1', '-i', music]
        filt.append(f'[{n + 1}:a]atrim=0:{TOTAL},afade=t=out:st={TOTAL - 2.5}:d=2.5,volume={MUSIC_VOLUME}[mus]')
        mix.append('[mus]')
    else:
        print('note: no music.wav in the work folder; rendering without a music bed')
    if ANSWER_FILE and ANSWER_T is not None:
        if os.path.exists(ANSWER_FILE):
            ms = int(max(0.0, ANSWER_T - ANSWER_SOUND_LEAD) * 1000)
            inputs += ['-i', ANSWER_FILE]
            filt.append(f'[{sum(1 for x in inputs if x == "-i") - 1}:a]aformat=channel_layouts=mono,'
                        f'adelay={ms}|{ms},volume={ANSWER_SOUND_VOLUME},apad=whole_dur={TOTAL}[ans]')
            mix.append('[ans]')
        else:
            print(f'note: answer sound not found at {ANSWER_FILE}; rendering without it')
    filt.append(f'{"".join(mix)}amix=inputs={len(mix)}:normalize=0,alimiter=limit=0.95,'
                'aformat=sample_rates=44100:channel_layouts=stereo[out]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filt), '-map', '[out]',
                    '-t', str(TOTAL), path], check=True)


if __name__ == '__main__':
    json.dump({'total': TOTAL, 'scenes': SC_T, 'captions': CAPS}, open(os.path.join(WORK, 'timeline.json'), 'w'), indent=1)
    print(f'length {TOTAL:.1f}s, {len(SC)} scenes, {len(CAPS)} captions')
    if args.preview:
        # one frame per scene, 60% of the way through it, as a contact sheet
        tw, th = W // 4, H // 4
        frames = [compose(SC_T[i] + 0.6 * (SC_T[i + 1] - SC_T[i])).resize((tw, th)) for i in range(len(SC))]
        cols = 7 if W < H else 4
        sheet = Image.new('RGB', (tw * cols, th * math.ceil(len(frames) / cols)), 'white')
        for i, f in enumerate(frames):
            sheet.paste(f, ((i % cols) * tw, (i // cols) * th))
        out = PREVIEW
        sheet.save(out, quality=85)
        print('preview:', out)
        sys.exit()
    mix_path, raw = os.path.join(WORK, f"mix{L['suffix']}.wav"), os.path.join(WORK, f"raw{L['suffix']}.mp4")
    build_audio(mix_path)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                          '-r', str(FPS), '-i', '-', '-i', mix_path, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
                          '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', '-shortest', raw], stdin=subprocess.PIPE)
    nfr = int(TOTAL * FPS)
    for f in range(nfr):
        p.stdin.write(compose(f / FPS).tobytes())
        if f % 300 == 0:
            print('frame', f, '/', nfr, flush=True)
    p.stdin.close()
    if p.wait():
        sys.exit('video encode failed')
    # final: smaller file, loudness for phones (about -14 LUFS)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-c:v', 'libx264', '-preset', 'slow', '-crf', '23',
                    '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac',
                    '-b:a', '192k', '-movflags', '+faststart', OUT], check=True)
    print('done:', OUT)
