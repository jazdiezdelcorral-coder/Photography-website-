#!/usr/bin/env python3
"""Make the small preview copies the site shows in grids and strips. Run from the site folder:

    python3 tools/make-thumbs.py

For every photo in images/ it writes three smaller copies, all with no hidden data:
  images/s/<name>  300px  - tiny strips, menu pills, the row under the full-screen preview
  images/t/<name>  720px  - photo walls and main photos
  images/m/<name> 1400px  - full screen on phones
Full-size photos are only loaded in full screen on bigger screens.
Run it every time you add or change a photo (tools/check-site.py fails if a preview is missing).
"""
import glob
import os
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
SIZES = {"s": (300, 75), "t": (720, 74), "m": (1400, 80)}  # t was 900px/78: 41% heavier, slow on phone data
made = 0
for folder, (px, q) in SIZES.items():
    os.makedirs(f"images/{folder}", exist_ok=True)
    for src in sorted(glob.glob("images/*.jpg")):
        out = os.path.join(f"images/{folder}", os.path.basename(src))
        if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(src):
            continue
        with Image.open(src) as im:
            im = ImageOps.exif_transpose(im).convert("RGB")
            im.thumbnail((px, px), Image.LANCZOS)
            clean = Image.new("RGB", im.size)
            clean.paste(im)
            clean.save(out, "JPEG", quality=q, optimize=True, progressive=True)
        made += 1
    # remove copies whose photo is gone
    for t in glob.glob(f"images/{folder}/*.jpg"):
        if not os.path.exists(os.path.join("images", os.path.basename(t))):
            os.remove(t)
print(f"Made {made} new copies; images/s, images/t and images/m are up to date.")
