"""Crop a rectangle of the game canvas out of a screenshot and blow it up, so pixels can be counted.

    uv run --with pillow python research/zoom.py shot.png out.png 100 30 80 60 6

Coordinates are in the canvas' own 240 by 135 pixels, not in the screenshot's.
"""

import sys

from PIL import Image

src, out = sys.argv[1], sys.argv[2]
cx, cy, cw, ch, z = (int(a) for a in sys.argv[3:8])

# The canvas is centred in a 1280 by 760 window and scaled by a whole number.
shot = Image.open(src).convert("RGB")
scale = max(1, min(shot.width // 240, shot.height // 135))
left, top = (shot.width - 240 * scale) // 2, (shot.height - 135 * scale) // 2

box = (left + cx * scale, top + cy * scale, left + (cx + cw) * scale, top + (cy + ch) * scale)
crop = shot.crop(box)
crop.resize((crop.width * z, crop.height * z), Image.NEAREST).save(out)
print(out, crop.size)
