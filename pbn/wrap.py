"""Mirror-wrap padding for the framed kit (BRRKR, imageFillingMode "contain").

With "contain", PrintKK maps the image onto the whole canvas sheet, and the
outer band wraps round the frame. Measured on 2026-12-07 (correlation 0.93):
the front shows the image minus left 10.2%, top 12.5%, right 12.2% and
bottom 9.3%. This pads the artwork with mirrored edges so the ORIGINAL artwork
lands exactly on the front face.

Usage: python3 pbn/wrap.py in.png out.png  (portrait input uses the N9Y1D bands)
"""
import sys
from PIL import Image, ImageOps

# Fraction of the uploaded image lost on each side (front face = the rest).
# Landscape framed kit BRRKR (measured 2026-12-07):
L, T, R, B = 0.102, 0.125, 0.122, 0.093
# Portrait framed kit N9Y1D "with Stand" (measured 2026-12-11 with a band grid:
# about 8.5% wraps on every side; 8% is used so no mirrored strip shows):
PORTRAIT = (0.08, 0.08, 0.08, 0.08)


def mirror_wrap(src, bands=None):
    L, T, R, B = bands or (globals()["L"], globals()["T"], globals()["R"], globals()["B"])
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
    out = mirror_wrap(im, PORTRAIT if im.height > im.width else None)
    out.save(sys.argv[2])
    print(im.size, "->", out.size)
