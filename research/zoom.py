"""Crop a rectangle of the game canvas out of a screenshot and blow it up, so pixels can be counted.

    uv run --with pillow python research/zoom.py shot.png out.png 100 30 80 60 6

Coordinates are in the canvas' own 240 by 135 pixels, not in the screenshot's.
"""

import sys

from PIL import Image

src, out = sys.argv[1], sys.argv[2]
cx, cy, cw, ch, z = (int(a) for a in sys.argv[3:8])
off = [int(a) for a in sys.argv[8:10]]

# The canvas is scaled by a whole number to fill the window. Where it lands depends on the badge above it, so
# the offset can be given; otherwise it is assumed to be centred.
shot = Image.open(src).convert("RGB")
scale = max(1, min(shot.width // 240, shot.height // 135))
left = off[0] if len(off) > 0 else (shot.width - 240 * scale) // 2
top = off[1] if len(off) > 1 else (shot.height - 135 * scale) // 2

box = (left + cx * scale, top + cy * scale, left + (cx + cw) * scale, top + (cy + ch) * scale)
crop = shot.crop(box)
crop.resize((crop.width * z, crop.height * z), Image.NEAREST).save(out)
print(out, crop.size)
