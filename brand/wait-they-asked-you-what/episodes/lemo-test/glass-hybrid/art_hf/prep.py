"""Higgsfield art → cut-outs the pop-up book can load.  python3 art_hf/prep.py
raw/<name>.png (transparent PNGs, or flat light-grey backgrounds for the first two base characters)
→ cut/<name>.webp: background removed, cropped to the paper edge, at most MAXPX on the long side."""
import os, glob, numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'cut'); os.makedirs(OUT, exist_ok=True)
MAXPX = 900

def key_grey(im):
    """Flat grey background → alpha, by flood-filling from the border (the white die-cut edge stops the fill)."""
    a = np.asarray(im.convert('RGB')).astype(int); h, w, _ = a.shape
    bg = np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), axis=0)
    near = (np.abs(a - bg).sum(-1) < 40)
    from collections import deque
    seen = np.zeros((h, w), bool); q = deque()
    for x in range(w): q.extend([(0, x), (h - 1, x)])
    for y in range(h): q.extend([(y, 0), (y, w - 1)])
    while q:
        y, x = q.popleft()
        if seen[y, x] or not near[y, x]: continue
        seen[y, x] = True
        if y > 0: q.append((y - 1, x))
        if y < h - 1: q.append((y + 1, x))
        if x > 0: q.append((y, x - 1))
        if x < w - 1: q.append((y, x + 1))
    alpha = Image.fromarray(((~seen) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    out = im.convert('RGBA'); out.putalpha(alpha); return out

for f in sorted(glob.glob(os.path.join(HERE, 'raw', '*.png'))):
    n = os.path.basename(f)[:-4]; im = Image.open(f)
    im = im.convert('RGBA') if im.mode == 'RGBA' else key_grey(im)
    a = np.asarray(im)[..., 3]; ys, xs = np.where(a > 24)
    im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    if max(im.size) > MAXPX: im.thumbnail((MAXPX, MAXPX), Image.LANCZOS)
    im.save(os.path.join(OUT, n + '.webp'), quality=92, method=6)
    print(n, im.size)
