"""Create the framed + kit-only PrintKK designs for one painting.

Usage: python3 pbn/make_kit.py "<Design>" <4k image URL or path> '<tags JSON>' <out_dir>

Orientation comes from the image:
  landscape -> framed BRRKR (mirror-wrap, contain) + frameless WJMTR (fill)
  portrait  -> framed N9Y1D "with Stand" (mirror-wrap, contain) + frameless WJMTQ (fill)
Prints one line: DONE <framed code> <kit code>, and saves the first 3 mockups of each to out_dir.
"""
import json, os, sys, requests
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pk import call, create_design, upload_image
from wrap import mirror_wrap, PORTRAIT
from PIL import Image

SURFACE, AREA_A, AREA_B = "1812673652333338626", "1812673652333338627", "1812780548839034882"


def main(design, src, tags, out):
    os.makedirs(out, exist_ok=True)
    slug = "".join(c if c.isalnum() else "-" for c in design.lower()).strip("-")
    raw = os.path.join(out, slug + "_4k.png")
    if src.startswith("http"):
        open(raw, "wb").write(requests.get(src, timeout=300).content)
    else:
        raw = src
    im = Image.open(raw).convert("RGB")
    portrait = im.height > im.width
    plain, wrapped = os.path.join(out, slug + "_plain.jpg"), os.path.join(out, slug + "_wrapped.jpg")
    im.save(plain, quality=92)
    mirror_wrap(im, PORTRAIT if portrait else None).save(wrapped, quality=92)
    short = design[:28]  # PrintKK rejects upload file names over 50 characters
    fid = upload_image(wrapped, f"{short} - PBN (Framed).jpg")
    pid = upload_image(plain, f"{short} - PBN (Kit).jpg")
    base = f"{design} - Paint by Numbers Kit - 50x40 cm"
    f = create_design({"productCode": "N9Y1D" if portrait else "BRRKR", "isWhole": 1, "designTags": tags,
                       "productPrintAreas": [{"printAreaCode": SURFACE, "imageId": fid, "imageFillingMode": "contain"}]},
                      base + " (Framed)", 300)
    k = create_design({"productCode": "WJMTQ" if portrait else "WJMTR", "isWhole": 0, "designTags": tags,
                       "productPrintAreas": [{"printAreaCode": AREA_A, "imageId": pid, "imageFillingMode": "fill"},
                                             {"printAreaCode": AREA_B, "imageId": pid, "imageFillingMode": "fill"}]},
                      base + " (Kit only)", 300)
    for code, tag in ((f, "framed"), (k, "kit")):
        st, d = call("GET", f"/api/v1/design/{code}")
        for i, u in enumerate(d["data"]["designImageUrls"][:3]):
            open(os.path.join(out, f"{slug}_{tag}_{i}.jpg"), "wb").write(requests.get(u, timeout=120).content)
    print("DONE", f, k, "portrait" if portrait else "landscape", flush=True)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], json.loads(sys.argv[3]), sys.argv[4])
