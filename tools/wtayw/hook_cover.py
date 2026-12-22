"""Instagram / Facebook Reels cover (1080x1920) for one hook: a kicker line on a mustard scrap at the top,
the question on a big tomato scrap at the bottom, both inside the middle 3:4 band the profile grid shows (y 240-1680).
Usage: python3 tools/wtayw/hook_cover.py ART.jpg "BET YOU CAN'T ANSWER THIS:" "WHY DOES|POPCORN POP?" OUT.jpg
Use | to break the question into lines.
"""
import os, sys, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts') + '/'
NAVY, TOM, MUS, CREAM = (31, 42, 68), (229, 83, 61), (242, 179, 61), (246, 235, 217)
W, H = 2160, 3840
art, KICK, Q, out = sys.argv[1:5]
slab = lambda s: ImageFont.truetype(F + 'AlfaSlabOne.ttf', s)
src = Image.open(art).convert('RGB')
sc = max(W / src.width, H / src.height)
bg = src.resize((round(src.width * sc), round(src.height * sc)), Image.LANCZOS)
bg = bg.crop(((bg.width - W) // 2, (bg.height - H) // 2, (bg.width - W) // 2 + W, (bg.height - H) // 2 + H)).convert('RGBA')

def torn(w, h, fill, seed, jag=18, step=34):
    r = random.Random(seed)
    pts = [(x, r.randint(0, jag)) for x in range(0, w + 1, step)] + [(w - r.randint(0, jag), y) for y in range(0, h + 1, step)]
    pts += [(x, h - r.randint(0, jag)) for x in range(w, -1, -step)] + [(r.randint(0, jag), y) for y in range(h, -1, -step)]
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); ImageDraw.Draw(im).polygon(pts, fill=fill); return im

def shadowed(im, off=(18, 24), blur=16, a=120):
    p = blur * 3; o = Image.new('RGBA', (im.width + p * 2 + off[0], im.height + p * 2 + off[1]), (0, 0, 0, 0))
    s = Image.new('RGBA', im.size, (10, 12, 25, 0)); s.putalpha(im.getchannel('A').point(lambda v: v * a // 255))
    o.alpha_composite(s, (p + off[0], p + off[1])); o = o.filter(ImageFilter.GaussianBlur(blur)); o.alpha_composite(im, (p, p)); return o

def block(lines, size, fill, stroke, sw, shadow):
    f = slab(size); lh = int(size * 1.08); pad = int(size * 0.25)
    widths = [f.getbbox(l, stroke_width=sw) for l in lines]
    w = max(b[2] - b[0] for b in widths) + pad * 2
    im = Image.new('RGBA', (w, lh * len(lines) + pad * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for i, (l, b) in enumerate(zip(lines, widths)):
        x = (w - (b[2] - b[0])) // 2 - b[0]; y = pad + i * lh - b[1]
        if shadow:
            sh = Image.new('RGBA', im.size, (0, 0, 0, 0))
            ImageDraw.Draw(sh).text((x + int(size * .05), y + int(size * .07)), l, font=f, fill=(15, 18, 30, 200), stroke_width=sw, stroke_fill=(15, 18, 30, 200))
            im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(size * 0.02)))
        d.text((x, y), l, font=f, fill=fill, stroke_width=sw, stroke_fill=stroke)
    return im

def fit(lines, maxw, fill, stroke, swr, shadow, start):
    s = start
    while True:
        im = block(lines, s, fill, stroke, max(3, int(s * swr)), shadow)
        if im.width <= maxw: return im
        s -= 6

q = fit(Q.split('|'), int(W * 0.84), CREAM, NAVY, 0.09, True, 330)
big = torn(q.width + 60, int(q.height * 0.9), TOM + (255,), 9, jag=22)
big.alpha_composite(q, (30, int(-q.height * 0.04)))
big = shadowed(big.rotate(-2.5, expand=True, resample=Image.BICUBIC))
k = fit(KICK.split('|'), int(W * 0.80), NAVY, MUS, 0.0, False, 150)
small = torn(k.width + 60, int(k.height * 0.86), MUS + (255,), 5, jag=16)
small.alpha_composite(k, (30, int(-k.height * 0.06)))
small = shadowed(small.rotate(2.5, expand=True, resample=Image.BICUBIC))
bg.alpha_composite(small, ((W - small.width) // 2, 520))
bg.alpha_composite(big, ((W - big.width) // 2, 3330 - big.height))
bg.convert('RGB').resize((1080, 1920), Image.LANCZOS).save(out, quality=92, optimize=True)
