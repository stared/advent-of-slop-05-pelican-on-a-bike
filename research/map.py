#!/usr/bin/env python3
"""Render maps of the ride so the page can be checked against the real Warsaw.

    uv run --with pillow research/map.py            # every view it knows

Views land in research/img/. Two basemaps: OSM (labels, streets) and Esri World Imagery (the actual
ground, so the promenade, the skarpa and the width of the river can be seen). Landmarks come from
research/data/landmarks.json plus a hand-checked list in NOTES.md; the routed line comes from
research/data/route-*.json when it exists.
"""
from __future__ import annotations

import json
import math
import os
import sys
import time
import urllib.request

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "research", "img")
DATA = os.path.join(ROOT, "research", "data")
CACHE = os.path.join(ROOT, "research", ".tilecache")
TILE = 256
UA = {"User-Agent": "advent-of-slop-05 research (personal use)"}

OSM = "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
SAT = ("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/"
       "MapServer/tile/{z}/{y}/{x}")
PLACES = ("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/"
          "World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}")

FONTS = [
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "/System/Library/Fonts/Helvetica.ttc",
    "/System/Library/Fonts/SFNS.ttf",
]


# ---------------------------------------------------------------------------------------- geometry


def deg2num(lat: float, lon: float, z: int) -> tuple[float, float]:
    n = 2.0 ** z
    x = (lon + 180.0) / 360.0 * n
    y = (1.0 - math.log(math.tan(math.radians(lat)) + 1.0 / math.cos(math.radians(lat))) / math.pi) / 2.0 * n
    return x, y


def num2px(lat: float, lon: float, z: int, origin: tuple[float, float]) -> tuple[float, float]:
    """Pixel position of a lat/lon inside a tile grid whose top-left tile corner is `origin`."""
    x, y = deg2num(lat, lon, z)
    return (x - origin[0]) * TILE, (y - origin[1]) * TILE


# ----------------------------------------------------------------------------------------- tiles


def fetch(url: str) -> bytes:
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, str(abs(hash(url)) % 10 ** 15) + ".img")
    if os.path.exists(path) and os.path.getsize(path) > 0:
        with open(path, "rb") as fh:
            return fh.read()
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=30) as resp:
                body = resp.read()
            with open(path, "wb") as fh:
                fh.write(body)
            return body
        except Exception as exc:  # noqa: BLE001 - tiles are best effort
            print(f"    tile {url} attempt {attempt + 1}: {exc}", file=sys.stderr)
            time.sleep(2 * (attempt + 1))
    return b""


def mosaic(tmpl: str, z: int, box: tuple[float, float, float, float], pad: int = 1) -> Image.Image:
    """box = (minLat, minLon, maxLat, maxLon) -> image covering it."""
    min_lat, min_lon, max_lat, max_lon = box
    x0, y0 = deg2num(max_lat, min_lon, z)  # north-west corner
    x1, y1 = deg2num(min_lat, max_lon, z)  # south-east corner
    ox = math.floor(x0) - pad
    oy = math.floor(y0) - pad
    w = int(math.ceil(x1)) - ox + pad
    h = int(math.ceil(y1)) - oy + pad
    out = Image.new("RGB", (w * TILE, h * TILE), (24, 26, 32))
    for tx in range(ox, ox + w):
        for ty in range(oy, oy + h):
            body = fetch(tmpl.format(z=z, x=tx, y=ty))
            if not body:
                continue
            import io
            try:
                tile = Image.open(io.BytesIO(body)).convert("RGB")
            except Exception:  # noqa: BLE001
                continue
            out.paste(tile, ((tx - ox) * TILE, (ty - oy) * TILE))
    return out, (ox, oy)


def origin_for(box, z, pad=1):
    min_lat, min_lon, max_lat, max_lon = box
    x0, y0 = deg2num(max_lat, min_lon, z)
    x1, y1 = deg2num(min_lat, max_lon, z)
    return math.floor(x0) - pad, math.floor(y0) - pad


# ------------------------------------------------------------------------------------------- text


def font(size: int) -> ImageFont.FreeTypeFont:
    for path in FONTS:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:  # noqa: BLE001
                continue
    return ImageFont.load_default()


def label(draw: ImageDraw.ImageDraw, xy, text, color=(255, 255, 255), size=13, anchor="la"):
    x, y = xy
    f = font(size)
    bbox = draw.textbbox((x, y), text, font=f, anchor=anchor)
    draw.rectangle((bbox[0] - 2, bbox[1] - 1, bbox[2] + 2, bbox[3] + 1), fill=(12, 14, 20))
    draw.text((x, y), text, font=f, fill=color, anchor=anchor)


def dot(draw: ImageDraw.ImageDraw, xy, color, r=5, ring=(0, 0, 0)):
    x, y = xy
    draw.ellipse((x - r - 1, y - r - 1, x + r + 1, y + r + 1), fill=ring)
    draw.ellipse((x - r, y - r, x + r, y + r), fill=color)


# ------------------------------------------------------------------------------------------ content

# Hand-checked coordinates (Nominatim, 2026-12-05) - see research/NOTES.md for which bank each sits
# on. These are drawn on every view; landmarks.json is used for the "everything nearby" listing.
SPOTS = [
    # name, lat, lon, bank, colour
    ("Kopernik", 52.2417760, 21.0286002, "W", (255, 214, 64)),
    ("Royal Castle", 52.2479012, 21.0152788, "W", (255, 120, 120)),
    ("Silianski/Dabrowski bridge", 52.2479405, 21.0188736, "W", (120, 200, 255)),
    ("Kosciuszkowski embankment", 52.2467524, 21.0210109, "W", (120, 200, 255)),
    ("PKiN", 52.2317657, 21.0057979, "W", (200, 140, 255)),
    ("Poniatowski bridge", 52.2358813, 21.0407829, "E", (120, 200, 255)),
]

ROUTE_COLOURS = {"route-foot": (255, 255, 255), "route-bike": (0, 255, 140), "route-bike-nb": (255, 140, 0)}


def decode_polyline(text: str, precision: int = 6):
    """Valhalla returns a Google-encoded polyline string. Unravel it into (lat, lon) pairs."""
    scale = 10 ** precision
    lat = lon = 0
    pts = []
    i = 0
    while i < len(text):
        for index in range(2):
            shift = result = 0
            while True:
                chunk = ord(text[i]) - 63
                i += 1
                result |= (chunk & 0x1F) << shift
                shift += 5
                if chunk < 0x20:
                    break
            delta = (result >> 1) ^ -(result & 1)
            if index == 0:
                lat += delta
            else:
                lon += delta
        pts.append((lat / scale, lon / scale))
    return pts


def load_route(name: str):
    path = os.path.join(DATA, name + ".json")
    if not os.path.exists(path):
        return []
    with open(path) as fh:
        doc = json.load(fh)
    lines = doc.get("trip", {}).get("legs", [])
    pts = []
    for leg in lines:
        shape = leg.get("shape", [])
        if isinstance(shape, str):
            pts.extend(decode_polyline(shape))
            continue
        for pair in shape:
            if isinstance(pair, dict):
                pts.append((pair["lat"], pair["lon"]))
            else:
                pts.append((pair[1], pair[0]))
    return pts


def save(img: Image.Image, name: str) -> str:
    os.makedirs(IMG, exist_ok=True)
    path = os.path.join(IMG, name)
    img.save(path)
    print(f"  {name:34s} {img.width}x{img.height}  {os.path.getsize(path) // 1024} kB")
    return path


def view(name: str, box, z: int, base=OSM, marks=True, routes=True, scalebar=True, labels=True):
    """Render one map: basemap, optional satellite place labels, spots, routes, a scale bar."""
    img, origin = mosaic(base, z, box)
    draw = ImageDraw.Draw(img, "RGBA")
    if base == SAT and labels:
        lab, _ = mosaic(PLACES, z, box)
        img = Image.alpha_composite(img.convert("RGBA"), lab.convert("RGBA")).convert("RGB")
        draw = ImageDraw.Draw(img, "RGBA")
    if routes:
        for rname, colour in ROUTE_COLOURS.items():
            pts = load_route(rname)
            if len(pts) < 2:
                continue
            px = [num2px(lat, lon, z, origin) for lat, lon in pts]
            draw.line(px, fill=(0, 0, 0, 200), width=7)
            draw.line(px, fill=colour + (255,), width=4)
    if marks:
        for label_text, lat, lon, bank, colour in SPOTS:
            x, y = num2px(lat, lon, z, origin)
            if not (0 <= x < img.width and 0 <= y < img.height):
                continue
            dot(draw, (x, y), colour + (255,), r=5 if z < 16 else 7)
            if labels:
                label(draw, (x + 9, y - 8), label_text, colour + (255,), size=12 if z < 16 else 14)
    if scalebar:
        metres_per_px = 156543.03392 * math.cos(math.radians((box[0] + box[2]) / 2)) / (2 ** z)
        target = 500 if metres_per_px > 1.2 else (200 if metres_per_px > 0.5 else 100)
        px = target / metres_per_px
        x, y = 14, img.height - 22
        draw.rectangle((x - 6, y - 20, x + px + 44, y + 12), fill=(12, 14, 20, 210))
        draw.line((x, y, x + px, y), fill=(255, 255, 255, 255), width=3)
        draw.line((x, y - 5, x, y + 5), fill=(255, 255, 255, 255), width=3)
        draw.line((x + px, y - 5, x + px, y + 5), fill=(255, 255, 255, 255), width=3)
        label(draw, (x + px + 8, y - 9), f"{target} m", size=13)
    label(draw, (14, 12), f"{name}  z{z}  {'satellite' if base == SAT else 'OSM'}", size=14)
    return save(img, name + ".png")


def main():
    which = sys.argv[1:] or [
        # both banks, where everything is
        ("region-osm", (52.2280, 20.9930, 52.2580, 21.0620), 14, OSM),
        ("region-sat", (52.2280, 20.9930, 52.2580, 21.0620), 14, SAT),
        # our side: the bulwary promenade from the Silianski bridge down to Poniatowski
        ("west-bank-sat", (52.2340, 21.0090, 52.2510, 21.0360), 16, SAT),
        ("west-bank-osm", (52.2340, 21.0090, 52.2510, 21.0360), 16, OSM),
        # the other side, to see what the water hides from us
        ("east-bank-sat", (52.2330, 21.0300, 52.2510, 21.0580), 16, SAT),
        # Kopernik and the bend it sits on
        ("kopernik-sat", (52.2395, 21.0240, 52.2445, 21.0330), 17, SAT),
        ("kopernik-osm", (52.2395, 21.0240, 52.2445, 21.0330), 17, OSM),
        # the northern end of the ride, Castle Square to the Silianski bridge
        ("castle-sat", (52.2440, 21.0100, 52.2530, 21.0300), 17, SAT),
    ]
    print("rendering maps")
    for item in which:
        name, box, z, base = item
        view(name, box, z, base)


if __name__ == "__main__":
    main()
