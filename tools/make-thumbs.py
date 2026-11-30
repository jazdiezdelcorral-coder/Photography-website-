#!/usr/bin/env python3
"""Make the small preview copies the site shows in grids and strips. Run from the site folder:

    python3 tools/make-thumbs.py

For every photo in images/ it writes images/t/<same name>, 900px on the long side, with no hidden data.
Full-size photos are only loaded when someone opens a photo full screen.
Run it every time you add or change a photo (tools/check-site.py fails if a preview is missing).
"""
import glob
import os
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
os.makedirs("images/t", exist_ok=True)

made = 0
for src in sorted(glob.glob("images/*.jpg")):
    out = os.path.join("images/t", os.path.basename(src))
    if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(src):
        continue
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        im.thumbnail((900, 900), Image.LANCZOS)
        clean = Image.new("RGB", im.size)
        clean.paste(im)
        clean.save(out, "JPEG", quality=78, optimize=True, progressive=True)
    made += 1
# remove previews whose photo is gone
for t in glob.glob("images/t/*.jpg"):
    if not os.path.exists(os.path.join("images", os.path.basename(t))):
        os.remove(t)
print(f"Made {made} new preview(s); images/t/ now has {len(glob.glob('images/t/*.jpg'))}.")
