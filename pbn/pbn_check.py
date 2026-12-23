"""Paint-by-numbers conversion check for a generated painting.

Simulates what a PBN converter does to the artwork at final print size
(50 x 40 cm canvas): reduce to the colour budget (default 48), clean up
speckles, split into connected colour regions, then measures whether the
result is paintable and still looks like the original.

Usage (from the repo root):
    pip install -q scipy            # once per session, if missing
    python3 pbn/pbn_check.py <image.png> <out_dir> [--colours 48]

Writes <out_dir>/pbn_check.json and two preview images:
    pbn_sim.jpg       the simulated finished painting (reduced colours)
    pbn_outlines.jpg  the region outlines a painter would see
Prints the JSON. This is a technical simulation, not PrintKK's own
converter: PrintKK publishes no palette or conversion tool. It does not
replace the visual review in .claude/skills/pbn-design-optimisation.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

try:
    from scipy import ndimage
except ImportError:  # pragma: no cover
    sys.exit("scipy is missing: run `pip install -q scipy` and try again")

CANVAS_W_MM, CANVAS_H_MM = 500.0, 400.0
PX_PER_MM = 2.0                 # analysis scale: 1 px = 0.5 mm on the canvas
TINY_AREA_MM2 = 9.0             # under 3 x 3 mm: too small to paint comfortably
MIN_WIDTH_MM = 2.0              # thinner than this is a sliver
LABEL_DIAM_MM = 3.0             # a number needs a ~3 mm clear circle
NEAR_DUP_DE = 5.0               # palette entries closer than this look identical

# Hard limits, first set 2026-12-23 from Tasmanian Lavender Farm (passes), Golden
# Canal Sunset and Castle Path attempts 1-2 (busy palette-knife texture: fail).
LIMITS = {
    "max_colours": 48,
    "max_fidelity_de": 6.0,          # mean colour error vs the original, at viewing distance
    "max_speckle_pct": 20.0,         # pixels the clean-up filter had to change (noise, fragments)
    "max_tiny_area_pct": 6.0,        # canvas area in regions under 3 x 3 mm
    "max_sliver_area_pct": 3.0,      # canvas area in regions thinner than 2 mm
    "max_near_dup_pairs": 80,        # pairs of used colours a painter can't tell apart
}


def srgb_to_lab(rgb):
    c = rgb.astype(np.float64) / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    m = np.array([[0.4124, 0.3576, 0.1805],
                  [0.2126, 0.7152, 0.0722],
                  [0.0193, 0.1192, 0.9505]])
    xyz = c @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    L = 116 * f[..., 1] - 16
    a = 500 * (f[..., 0] - f[..., 1])
    b = 200 * (f[..., 1] - f[..., 2])
    return np.stack([L, a, b], axis=-1)


def check(path, out_dir, colours=48):
    os.makedirs(out_dir, exist_ok=True)
    src = Image.open(path).convert("RGB")
    W = int(CANVAS_W_MM * PX_PER_MM)
    H = int(CANVAS_H_MM * PX_PER_MM)
    img = src.resize((W, H), Image.LANCZOS)

    # 1. Light smoothing, then colour reduction by k-means in Lab space,
    #    as a converter would do it.
    img_s = img.filter(ImageFilter.MedianFilter(3))
    arr = np.array(img_s)
    lab_px = srgb_to_lab(arr).reshape(-1, 3)
    rng = np.random.default_rng(0)
    sample = lab_px[rng.choice(len(lab_px), 60000, replace=False)]
    cent = sample[rng.choice(len(sample), colours, replace=False)]
    for _ in range(20):
        dd = ((sample[:, None, :] - cent[None, :, :]) ** 2).sum(-1)
        a = dd.argmin(1)
        for k in range(colours):
            sel = sample[a == k]
            if len(sel):
                cent[k] = sel.mean(0)
    raw = np.empty(len(lab_px), dtype=np.uint8)
    for s in range(0, len(lab_px), 200000):
        chunk = lab_px[s:s + 200000]
        raw[s:s + 200000] = ((chunk[:, None, :] - cent[None, :, :]) ** 2).sum(-1).argmin(1)
    raw = raw.reshape(H, W)
    rgb_flat = arr.reshape(-1, 3).astype(np.float64)
    pal = np.zeros((colours, 3), dtype=np.uint8)
    for k in range(colours):
        sel = raw.ravel() == k
        if sel.any():
            pal[k] = rgb_flat[sel].mean(0).round().astype(np.uint8)
    # 2. Speckle clean-up (converters merge isolated pixels).
    q = Image.fromarray(raw, mode="L")
    clean = np.array(q.filter(ImageFilter.ModeFilter(5)))
    speckle_pct = 100.0 * float((raw != clean).mean())

    used = np.unique(clean)
    sim_rgb = pal[clean]

    # 3. Fidelity: does it still look like the original?
    # Compared at viewing distance (1.5 mm blur), so it measures whether the
    # picture still reads the same, not whether fine texture survived.
    blur = ImageFilter.GaussianBlur(3)
    lab_o = srgb_to_lab(np.array(img.filter(blur)))
    lab_s = srgb_to_lab(np.array(Image.fromarray(sim_rgb).filter(blur)))
    fidelity_de = float(np.sqrt(((lab_o - lab_s) ** 2).sum(-1)).mean())

    # 4. Near-identical shades in the palette that is actually used.
    lab_p = srgb_to_lab(pal[used].reshape(-1, 1, 3)).reshape(-1, 3)
    d = np.sqrt(((lab_p[:, None, :] - lab_p[None, :, :]) ** 2).sum(-1))
    iu = np.triu_indices(len(used), 1)
    near_dup_pairs = int((d[iu] < NEAR_DUP_DE).sum())

    # 5. Connected regions per colour (8-connected).
    px_area_mm2 = 1.0 / (PX_PER_MM ** 2)
    tiny_px = TINY_AREA_MM2 / px_area_mm2
    sliver_r = MIN_WIDTH_MM * PX_PER_MM / 2.0
    label_r = LABEL_DIAM_MM * PX_PER_MM / 2.0
    struct = np.ones((3, 3), bool)
    n_regions = n_tiny = n_sliver = n_labelable = 0
    tiny_area = sliver_area = 0
    edges = np.zeros_like(clean, dtype=bool)
    for c in used:
        mask = clean == c
        lab, n = ndimage.label(mask, structure=struct)
        if n == 0:
            continue
        sizes = np.bincount(lab.ravel())[1:]
        dist = ndimage.distance_transform_edt(np.pad(mask, 1))[1:-1, 1:-1]
        maxr = ndimage.maximum(dist, lab, index=np.arange(1, n + 1))
        n_regions += n
        tiny = sizes < tiny_px
        n_tiny += int(tiny.sum())
        tiny_area += int(sizes[tiny].sum())
        sliver = (~tiny) & (np.asarray(maxr) < sliver_r)
        n_sliver += int(sliver.sum())
        sliver_area += int(sizes[sliver].sum())
        n_labelable += int(((~tiny) & (np.asarray(maxr) >= label_r)).sum())
    edges[:, 1:] |= clean[:, 1:] != clean[:, :-1]
    edges[1:, :] |= clean[1:, :] != clean[:-1, :]
    total = clean.size
    tiny_area_pct = 100.0 * tiny_area / total
    sliver_area_pct = 100.0 * sliver_area / total

    # Previews.
    Image.fromarray(sim_rgb).save(os.path.join(out_dir, "pbn_sim.jpg"), quality=90)
    outl = np.full_like(sim_rgb, 255)
    outl[edges] = (90, 90, 90)
    Image.fromarray(outl).save(os.path.join(out_dir, "pbn_outlines.jpg"), quality=90)

    m = {
        "colours_used": int(len(used)),
        "fidelity_mean_delta_e": round(fidelity_de, 2),
        "speckle_pct": round(speckle_pct, 2),
        "regions": n_regions,
        "tiny_regions": n_tiny,
        "tiny_area_pct": round(tiny_area_pct, 2),
        "sliver_regions": n_sliver,
        "sliver_area_pct": round(sliver_area_pct, 2),
        "labelable_regions_pct": round(100.0 * n_labelable / max(1, n_regions - n_tiny), 1),
        "near_duplicate_shade_pairs": near_dup_pairs,
    }
    checks = {
        "colour_count": m["colours_used"] <= LIMITS["max_colours"],
        "fidelity": m["fidelity_mean_delta_e"] <= LIMITS["max_fidelity_de"],
        "noise_speckle": m["speckle_pct"] <= LIMITS["max_speckle_pct"],
        "tiny_regions": m["tiny_area_pct"] <= LIMITS["max_tiny_area_pct"],
        "thin_slivers": m["sliver_area_pct"] <= LIMITS["max_sliver_area_pct"],
        "near_identical_shades": m["near_duplicate_shade_pairs"] <= LIMITS["max_near_dup_pairs"],
    }

    def part(v, good, bad):  # 1.0 at or under `good`, 0.0 at or over `bad`
        return float(np.clip((bad - v) / (bad - good), 0.0, 1.0))

    score = 100 * (
        0.25 * part(m["fidelity_mean_delta_e"], 3.0, 8.0)
        + 0.20 * part(m["speckle_pct"], 8.0, 25.0)
        + 0.25 * part(m["tiny_area_pct"], 2.0, 10.0)
        + 0.15 * part(m["sliver_area_pct"], 0.5, 4.0)
        + 0.15 * part(m["near_duplicate_shade_pairs"], 10, 100)
    )
    result = {
        "image": os.path.abspath(path),
        "print_scale": f"{CANVAS_W_MM:.0f}x{CANVAS_H_MM:.0f} mm at {PX_PER_MM} px/mm",
        "metrics": m,
        "limits": LIMITS,
        "checks": checks,
        "all_checks_passed": all(checks.values()),
        "technical_score": round(score),
        "previews": [os.path.join(out_dir, "pbn_sim.jpg"),
                     os.path.join(out_dir, "pbn_outlines.jpg")],
        "not_checked": ["manufacturer palette (PrintKK publishes none; owner reviews in PrintKK)"],
    }
    with open(os.path.join(out_dir, "pbn_check.json"), "w") as fh:
        json.dump(result, fh, indent=2)
    return result


if __name__ == "__main__":
    args = sys.argv[1:]
    cols = 48
    if "--colours" in args:
        i = args.index("--colours")
        cols = int(args[i + 1])
        del args[i:i + 2]
    if len(args) != 2:
        sys.exit(__doc__)
    print(json.dumps(check(args[0], args[1], cols), indent=2))
