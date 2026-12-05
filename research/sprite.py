"""Render the bird map to a PNG so it can be drawn by hand and looked at.

    uv run --with pillow python research/sprite.py src/bird.ts /tmp/bird.png 12

It reads either a plain text file or a TypeScript file holding an array of strings, so what is looked at
here is exactly what src/bird.ts holds. Every character is one pixel; '.' is transparent and is drawn as a
checkerboard. The palette is the one in src/bird.ts.
"""

import re
import sys

from PIL import Image

path, out, zoom = sys.argv[1], sys.argv[2], int(sys.argv[3])

text = open(path).read()
if path.endswith(".ts"):
    text = re.sub(r"//[^\n]*", "", text)
    rows = re.findall(r"'([^']*)'", text)
else:
    rows = text.splitlines()
rows = [r for r in rows if r and set(r) <= set(".wsgkbBpPe")]
if not rows:
    sys.exit("no map rows found in " + path)

width = max(len(r) for r in rows)
for i, r in enumerate(rows):
    if len(r) != width:
        print("ragged row", i, len(r), "of", width)
rows = [r.ljust(width, ".") for r in rows]

INK = {
    "w": "#f8fbfc",
    "s": "#b9c8d2",
    "g": "#8fa3b1",
    "k": "#343a42",
    "b": "#f0a132",
    "B": "#bb7318",
    "p": "#f7caa7",
    "P": "#cd8f6f",
    "e": "#241f27",
}

img = Image.new("RGB", (width, len(rows)))
px = img.load()
for y, row in enumerate(rows):
    for x, ch in enumerate(row):
        if ch == ".":
            px[x, y] = (58, 66, 78) if (x + y) % 2 else (44, 50, 60)
        else:
            hexa = INK[ch]
            px[x, y] = tuple(int(hexa[i : i + 2], 16) for i in (1, 3, 5))

img.resize((width * zoom, len(rows) * zoom), Image.NEAREST).save(out)
print(out, img.size)