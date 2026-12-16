#!/usr/bin/env python3
"""Render Episode 001 'How is glass made?' (Direction A, cut-paper case file).
Frames are composed with PIL and piped to ffmpeg; audio is assembled with ffmpeg."""
import json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

D = '/tmp/claude-0/s/093488742317/scratchpad/ep1'
BRAND = '/home/user/All-Repo-Plugins/brand/wait-they-asked-you-what'
W, H, FPS = 1080, 1920, 30
TEMPO = 1.0
NAVY, TOMATO, MUSTARD, PAPER = (31, 42, 68), (229, 83, 61), (242, 179, 61), (246, 235, 217)
PREVIEW = '--preview' in sys.argv

SLAB = f'{D}/fonts/AlfaSlabOne.ttf'
NUN = f'{D}/fonts/Nunito.ttf'

def nunito(size, weight=b'ExtraBold'):
    f = ImageFont.truetype(NUN, size)
    try:
        f.set_variation_by_name(weight)
    except Exception:
        pass
    return f

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))

def silences(p):
    out = subprocess.run(['ffmpeg', '-i', p, '-af', 'silencedetect=n=-40dB:d=0.18', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    s, res = None, []
    for ln in out.splitlines():
        if 'silence_start' in ln:
            s = float(ln.split('silence_start: ')[1])
        elif 'silence_end' in ln and s is not None:
            e = float(ln.split('silence_end: ')[1].split()[0])
            res.append((s + e) / 2)
    return res

# ---------------------------------------------------------------- script
LINES = [  # id, speaker, gap before (s), caption chunks
    ('01', '', 0.35, ['Wait… they asked you WHAT?!']),
    ('02', '', 0.5, ['So today your little one asked you,', '“How is glass made?”', "And you didn't quite know the answer.", "Don't worry, let's find out together."]),
    ('03', '', 0.5, ['Long ago, an old Roman writer told a story.', 'Sailors on a beach lit a fire,', 'and the next morning,', 'they found shiny glass in the sand.']),
    ('04', '', 0.3, ['Is that true?', 'Probably just a legend.', "A beach fire isn't hot enough.", 'But the real secret really is', 'sand, plus a lot of heat.']),
    ('05', '', 0.5, ['The very first glass things were tiny beads,', 'made about 4,500 years ago.']),
    ('06', '', 0.4, ['Much later, about 2,000 years ago,', 'people learned to blow into hot glass', 'through a long pipe, like blowing a bubble,', 'to make cups and bottles.']),
    ('07', '', 0.5, ["Today, it's the same idea, just bigger."]),
    ('08', '', 0.35, ['One: mix sand with soda ash and limestone,', 'plus old broken glass.']),
    ('09', '', 0.35, ['Two: melt it in a giant furnace.', 'How hot do you think it is?', 'About 1,500°C.', "That's about six times hotter", 'than the hottest kitchen oven!']),
    ('10', '', 0.35, ['Three: for windows, the runny glass floats', 'on a pool of melted metal called tin,', 'so it spreads out perfectly flat.']),
    ('11', '', 0.35, ['Four: it cools down slowly,', "so it doesn't crack."]),
    ('12', '', 0.5, ['Fun fact! When lightning hits sand,', 'it can make glass tubes!']),
    ('13', '', 0.35, ['Fun fact! Volcanoes make a natural black glass,', 'called obsidian.']),
    ('14', '', 0.35, ['Fun fact! Glass can be melted and recycled,', 'again and again.']),
    ('15', '', 0.5, ['So now you know how to tell your little scientist:', 'Glass is made by melting sand, really, really hot,', 'until it goes runny.', 'Then shaping it, and letting it cool.']),
    ('16', '', 0.5, ['Got a big kid question next?', 'Follow, like and subscribe,', "and we'll crack the next one together!"]),
]
TAIL = 1.6

# tempo-adjusted voice files
os.makedirs(f'{D}/vo2/s', exist_ok=True)
t = 0.0
cues = {}
for lid, spk, gap, chunks in LINES:
    src, dst = f'{D}/vo2/{lid}.wav', f'{D}/vo2/s/{lid}.wav'
    if not os.path.exists(dst):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.1,areverse,silenceremove=stop_periods=-1:stop_duration=0.45:stop_threshold=-40dB:stop_silence=0.42', '-ar', '44100', '-ac', '1', dst], check=True)
    t += gap
    d = dur(dst)
    cues[lid] = (t, d, spk, chunks, silences(dst))
    t += d
TOTAL = t + TAIL

def at(lid, raw_offset=0.0):
    """Absolute time of a cue, offset given in the un-sped clip's seconds."""
    return cues[lid][0] + raw_offset / TEMPO

# caption chunks with times snapped to pauses
CAPS = []
for lid, (st, d, spk, chunks, sil) in cues.items():
    total_chars = sum(len(c) for c in chunks)
    bounds, acc = [0.0], 0
    for c in chunks[:-1]:
        acc += len(c)
        est = d * acc / total_chars
        near = [s for s in sil if abs(s - est) < 0.9 and s > bounds[-1] + 0.4]
        bounds.append(min(near, key=lambda s: abs(s - est)) if near else est)
    bounds.append(d)
    for i, c in enumerate(chunks):
        end = st + bounds[i + 1] + (0.25 if i == len(chunks) - 1 else 0)
        CAPS.append((st + bounds[i], end, spk, c, lid))

# scenes: image, start time, label (or None)
SC = [
    ('01', 0.0, None),
    ('02', at('02') - 0.2, None),
    ('03', at('03') - 0.2, None),
    ('04', at('05') - 0.2, ('THE OLDEN DAYS', 'about 4,500 years ago')),
    ('05', at('06') - 0.2, ('THE OLDEN DAYS', 'about 2,000 years ago')),
    ('06', at('08') - 0.2, ('STEP 1', 'Mix')),
    ('07', at('09') - 0.2, ('STEP 2', 'Melt ~1,500°C')),
    ('08', at('10') - 0.2, ('STEP 3', 'Float on tin')),
    ('09', at('11') - 0.2, ('STEP 4', 'Cool slowly')),
    ('10', at('12') - 0.2, ('FUN FACT #1', 'Lightning glass')),
    ('11', at('13') - 0.2, ('FUN FACT #2', 'Volcano glass')),
    ('12', at('14') - 0.2, ('FUN FACT #3', 'Recycle forever')),
    ('13', at('15') - 0.2, None),
    ('14', at('16') - 0.3, None),
]
SC_T = [s[1] for s in SC] + [TOTAL]

# ---------------------------------------------------------------- assets
def load_scene(k):
    im = Image.open(f'{D}/img/{k}.png').convert('RGB')
    s = W * 1.06 / im.width
    return im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)

IMGS = {k: load_scene(k) for k, _, _ in SC}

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
    import random
    r = random.Random(seed)
    pts = []
    for x in range(0, w + 1, 18):
        pts.append((x, r.randint(0, jag)))
    for y in range(0, h + 1, 18):
        pts.append((w - r.randint(0, jag), y))
    for x in range(w, -1, -18):
        pts.append((x, h - r.randint(0, jag)))
    for y in range(h, -1, -18):
        pts.append((r.randint(0, jag), y))
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(im).polygon(pts, fill=fill)
    return im

def label_scrap(small, big, seed):
    f1, f2 = nunito(34, b'Black'), ImageFont.truetype(SLAB, 58)
    w = max(f1.getlength(small), f2.getlength(big)) + 70
    h = 150
    tag = torn_rect(int(w), h, MUSTARD + (255,), seed)
    d = ImageDraw.Draw(tag)
    d.text((35, 20), small, font=f1, fill=TOMATO)
    d.text((35, 58), big, font=f2, fill=NAVY)
    return shadowed(tag.rotate(-3 if seed % 2 else 2.5, expand=True, resample=Image.BICUBIC))

LABELS = {k: label_scrap(*lab, seed=i + 3) for i, (k, _, lab) in enumerate(SC) if lab}

def wrap(text, font, maxw):
    words, lines, cur = text.split(), [], ''
    for wd in words:
        trial = (cur + ' ' + wd).strip()
        if font.getlength(trial) <= maxw or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = wd
    lines.append(cur)
    return lines

CAP_FONT = nunito(72, b'ExtraBold')
TAG_FONT = nunito(34, b'Black')
_cap_cache = {}
def caption_img(spk, text, big=False, dark=False):
    key = (spk, text, big, dark)
    if key in _cap_cache:
        return _cap_cache[key]
    font = nunito(76, b'Black') if big else CAP_FONT
    lines = wrap(text, font, W - 190)
    lh = int(font.size * 1.22)
    th = lh * len(lines)
    im = Image.new('RGBA', (W, th + 110), (0, 0, 0, 0))
    if not dark:
        card = torn_rect(W - 70, th + 70, PAPER + (244,), seed=len(text), jag=6)
        im.alpha_composite(shadowed(card, off=(4, 6), blur=8, alpha=90).crop((24, 24, 24 + W - 70 + 10, 24 + th + 80)), (35, 30))
    d = ImageDraw.Draw(im)
    if spk:
      tagc = TOMATO if spk == 'PIP' else MUSTARD
      tw = TAG_FONT.getlength(spk) + 40
      tag = torn_rect(int(tw), 52, tagc + (255,), seed=len(spk) + (7 if spk == 'PIP' else 2), jag=4)
      ImageDraw.Draw(tag).text((20, 6), spk, font=TAG_FONT, fill=PAPER if spk == 'PIP' else NAVY)
      im.alpha_composite(tag.rotate(-4, expand=True, resample=Image.BICUBIC), (int(W / 2 - tw / 2), 0))
    y = 72
    for ln in lines:
        lw = font.getlength(ln)
        d.text(((W - lw) / 2, y), ln, font=font, fill=TOMATO if big else (PAPER if dark else NAVY))
        y += lh
    _cap_cache[key] = im
    return im

# logo cards
logo = Image.open(f'{BRAND}/A1-logo.png').convert('RGB')
def logo_card(size, seed):
    lg = logo.resize((size, size), Image.LANCZOS).convert('RGBA')
    mask = torn_rect(size, size, (255, 255, 255, 255), seed=seed, jag=10).getchannel('A')
    lg.putalpha(mask)
    return shadowed(lg, off=(10, 14), blur=14, alpha=120)
LOGO_TITLE = logo_card(640, 11)
LOGO_END = logo_card(680, 12)

def button(text, sub):
    f = ImageFont.truetype(SLAB, 56)
    w = int(f.getlength(text)) + 90
    b = torn_rect(w, 120, TOMATO + (255,), seed=21, jag=6)
    ImageDraw.Draw(b).text((45, 24), text, font=f, fill=PAPER)
    out = shadowed(b.rotate(-2, expand=True, resample=Image.BICUBIC))
    return out
BTN = button('FOLLOW • LIKE • SUBSCRIBE', None)
PROMISE_FONT = nunito(42, b'Bold')
PANEL_PROMISE = torn_rect(820, 150, NAVY + (235,), seed=31, jag=6)
PANEL_CAP = torn_rect(1000, 290, NAVY + (235,), seed=32, jag=6)

# ---------------------------------------------------------------- frame composer
def ease_out(x):
    x = max(0.0, min(1.0, x))
    return 1 - (1 - x) ** 3

def back_out(x):
    x = max(0.0, min(1.0, x))
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2

def scene_frame(idx, lt, length):
    k = SC[idx][0]
    im = IMGS[k]
    p = lt / max(length, 0.01)
    z = 1.0 + 0.05 * p if idx % 2 == 0 else 1.05 - 0.05 * p
    cw = im.width / z
    ch = min(cw * H / W, im.height)
    cw = ch * W / H
    mx, my = im.width - cw, im.height - ch
    dx = mx * (0.5 + (0.35 * (p - 0.5) if idx % 3 else -0.35 * (p - 0.5)))
    dy = my * 0.5
    frame = im.transform((W, H), Image.EXTENT, (dx, dy, dx + cw, dy + ch), Image.BILINEAR)
    return frame.convert('RGBA')

def compose(tt):
    # which scene
    idx = max(i for i, s in enumerate(SC_T[:-1]) if s <= tt)
    st, en = SC_T[idx], SC_T[idx + 1]
    lt = tt - st
    fr = scene_frame(idx, lt, en - st)
    # slide-up transition from the previous scene (cut-paper sheet sliding in)
    TR = 0.32
    if idx > 0 and lt < TR:
        prev = scene_frame(idx - 1, SC_T[idx] - SC_T[idx - 1] + lt, SC_T[idx] - SC_T[idx - 1])
        e = ease_out(lt / TR)
        y = int(H * (1 - e))
        base = prev.copy()
        sh = Image.new('RGBA', (W, 40), (0, 0, 0, 0))
        for i in range(40):
            ImageDraw.Draw(sh).line([(0, i), (W, i)], fill=(20, 20, 30, int(90 * (i / 40))))
        if y > 40:
            base.alpha_composite(sh, (0, y - 40))
        base.paste(fr.crop((0, 0, W, H - y)), (0, y))
        fr = base
    k = SC[idx][0]
    # title card
    if k == '01':
        e = back_out(min(1, max(0, tt - 0.05) / 0.45))
        if e > 0.01:
            s = max(0.05, e)
            lg = LOGO_TITLE.resize((int(LOGO_TITLE.width * s), int(LOGO_TITLE.height * s)), Image.BICUBIC)
            fr.alpha_composite(lg, (int(W / 2 - lg.width / 2), int(350 - lg.height / 2)))
    # end card
    if k == '14':
        e = back_out(min(1, lt / 0.45))
        if e > 0.01:
            s = max(0.05, e)
            lg = LOGO_END.resize((int(LOGO_END.width * s), int(LOGO_END.height * s)), Image.BICUBIC)
            fr.alpha_composite(lg, (int(W / 2 - lg.width / 2), int(850 - lg.height / 2)))
        e2 = back_out(min(1, max(0, lt - 1.4) / 0.4))
        if e2 > 0.01:
            pulse = 1 + 0.03 * math.sin(max(0, lt - 1.8) * 6)
            s = max(0.05, e2 * pulse)
            b = BTN.resize((int(BTN.width * s), int(BTN.height * s)), Image.BICUBIC)
            fr.alpha_composite(b, (int(W / 2 - b.width / 2), int(1335 - b.height / 2)))
        if lt > 0.8:
            fr.alpha_composite(PANEL_PROMISE, (int(W / 2 - PANEL_PROMISE.width / 2), 1415))
            d = ImageDraw.Draw(fr)
            for i, ln in enumerate(['Big kid questions.', 'Short answers you can actually use.']):
                lw = PROMISE_FONT.getlength(ln)
                d.text(((W - lw) / 2, 1440 + i * 56), ln, font=PROMISE_FONT, fill=PAPER)
    # scene label scrap
    if k in LABELS and lt > 0.25:
        lab = LABELS[k]
        e = back_out(min(1, (lt - 0.25) / 0.35))
        s = max(0.05, e)
        lb = lab.resize((int(lab.width * s), int(lab.height * s)), Image.BICUBIC)
        x, y = 20, 235
        fr.alpha_composite(lb, (x, y))
    # caption
    for cs, ce, spk, text, lid in CAPS:
        if cs - 0.05 <= tt < ce:
            big = lid == '15' and not text.startswith('So now')
            cap = caption_img(spk, text, big=big, dark=(k == '14'))
            a = ease_out((tt - cs + 0.05) / 0.18)
            ybase = (1520 - cap.height) if k != '14' else 215
            y = int(ybase + 30 * (1 - a))
            if k == '14':
                fr.alpha_composite(PANEL_CAP, (int(W / 2 - PANEL_CAP.width / 2), y - 20))
            fr.alpha_composite(cap, (0, y))
            break
    return fr.convert('RGB')

_dark = {}
def recolor_for_dark(cap):
    key = id(cap)
    if key not in _dark:
        r, g, b, a = cap.split()
        im = cap.copy()
        px = im.load()
        for yy in range(im.height):
            for xx in range(im.width):
                pr, pg, pb, pa = px[xx, yy]
                if pa and (pr, pg, pb) == NAVY:
                    px[xx, yy] = PAPER + (pa,)
        # anti-aliased edges: blend navy-ish to paper
        _dark[key] = im
    return _dark[key]

# ---------------------------------------------------------------- audio
def build_audio():
    inputs, filt, mix = [], [], []
    for i, (lid, (st, d, spk, ch, sil)) in enumerate(cues.items()):
        inputs += ['-i', f'{D}/vo2/s/{lid}.wav']
        filt.append(f'[{i}:a]adelay={int(st * 1000)}|{int(st * 1000)},apad=whole_dur={TOTAL}[v{i}]')
        mix.append(f'[v{i}]')
    n = len(cues)
    # paper swishes at scene changes
    sw = []
    for j, s in enumerate(SC_T[1:-1]):
        sw.append(s)
    inputs += ['-f', 'lavfi', '-t', str(TOTAL), '-i', 'anoisesrc=color=pink:amplitude=0.6:sample_rate=44100']
    expr = '+'.join([f'between(t,{s:.3f},{s + 0.32:.3f})*sin(PI*(t-{s:.3f})/0.32)' for s in sw])
    filt.append(f'[{n}:a]bandpass=f=2600:width_type=o:w=2,volume=\'0.10*({expr})\':eval=frame[sw]')
    # NB: eval=frame is coarse; use per-sample via aeval instead
    filt[-1] = f'[{n}:a]bandpass=f=2600:width_type=o:w=2,aeval=\'val(0)*0.12*({expr})\':c=same[sw]'
    mix.append('[sw]')
    music = f'{D}/music.wav'
    if os.path.exists(music):
        inputs += ['-stream_loop', '-1', '-i', music]
        filt.append(f'[{n + 1}:a]atrim=0:{TOTAL},afade=t=out:st={TOTAL - 2.5}:d=2.5,volume=0.13[mus]')
        mix.append('[mus]')
    filt.append(f'{"".join(mix)}amix=inputs={len(mix)}:normalize=0,alimiter=limit=0.95,aformat=sample_rates=44100:channel_layouts=stereo[out]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filt), '-map', '[out]',
                    '-t', str(TOTAL), f'{D}/mix.wav'], check=True)

if __name__ == '__main__':
    json.dump({'total': TOTAL, 'scenes': SC_T, 'caps': CAPS}, open(f'{D}/timeline.json', 'w'), indent=1, default=str)
    print('TOTAL', round(TOTAL, 2))
    if PREVIEW:
        for tt in [0.6, at('02') + 1, at('04') + 5, at('05') + 1, at('08') + 1, at('09') + 2.5, at('13') + 1, at('15') + 4, at('16') + 2.5, at('07') + 0.5]:
            compose(tt).resize((540, 960)).save(f'{D}/prev_{tt:06.2f}.jpg', quality=85)
        sys.exit()
    build_audio()
    nfr = int(TOTAL * FPS)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                          '-i', '-', '-i', f'{D}/mix.wav', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19',
                          '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest',
                          f'{D}/ep001.mp4'], stdin=subprocess.PIPE)
    for f in range(nfr):
        p.stdin.write(compose(f / FPS).tobytes())
        if f % 300 == 0:
            print('frame', f, '/', nfr, flush=True)
    p.stdin.close()
    p.wait()
    print('done', p.returncode)
