"""Mirror-wrap padding for the framed kit (BRRKR, imageFillingMode "contain").

With "contain", PrintKK maps the image onto the whole canvas sheet, and the
outer band wraps round the frame. Measured on 2026-12-07 (correlation 0.93):
the front shows the image minus left 10.2%, top 12.5%, right 12.2% and
bottom 9.3%. This pads the artwork with mirrored edges so the ORIGINAL artwork
lands exactly on the front face.

Usage: python3 pbn/wrap.py in.png out.png
"""
import sys
from PIL import Image, ImageOps

# Fraction of the uploaded image lost on each side (front face = the rest).
L, T, R, B = 0.102, 0.125, 0.122, 0.093


def mirror_wrap(src):
    w, h = src.size
    W = round(w / (1 - L - R))
    H = round(h / (1 - T - B))
    pl, pt = round(W * L), round(H * T)
    pr, pb = W - w - pl, H - h - pt
    # Mirror tiles: build a 3x3 mirrored mosaic and crop around the centre.
    fx, fy, fxy = ImageOps.mirror(src), ImageOps.flip(src), ImageOps.flip(ImageOps.mirror(src))
    big = Image.new(src.mode, (w * 3, h * 3))
    tiles = [[fxy, fy, fxy], [fx, src, fx], [fxy, fy, fxy]]
    for r in range(3):
        for c in range(3):
            big.paste(tiles[r][c], (c * w, r * h))
    return big.crop((w - pl, h - pt, 2 * w + pr, 2 * h + pb))


if __name__ == "__main__":
    im = Image.open(sys.argv[1]).convert("RGB")
    out = mirror_wrap(im)
    out.save(sys.argv[2])
    print(im.size, "->", out.size)
