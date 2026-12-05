"""Named places on the west bank between the science centre and the Barbican, from south to north.

The start menu offers a handful of these, so the list has to come from data rather than from memory: this walks
every element in data/landmarks.json and data/west-bank-paths.json, works out its centre (nodes carry lat and
lon, relations carry a centre, ways carry a geometry), keeps the ones with a name, and prints the ones on the
west bank in the reach the ride covers, ordered by latitude -- which going north is the order they are met in.

    uv run research/spots.py
"""

import json
import math
import os

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, 'data')

SOUTH = 52.2395  # a little south of Centrum Nauki Kopernik
NORTH = 52.2515  # and a little north of the Barbican


def load(name):
    with open(os.path.join(DATA, name)) as fh:
        return json.load(fh)


def centre(element):
    if 'lat' in element:
        return element['lat'], element['lon']
    if 'center' in element:
        return element['center']['lat'], element['center']['lon']
    geometry = element.get('geometry')
    if geometry:
        lat = sum(p['lat'] for p in geometry) / len(geometry)
        lon = sum(p['lon'] for p in geometry) / len(geometry)
        return lat, lon
    return None


def river_lon(lat, line):
    for (la, oa), (lb, ob) in zip(line, line[1:]):
        if la <= lat <= lb or lb <= lat <= la:
            return oa + (lat - la) / (lb - la) * (ob - oa)
    return None


RIVER = [(p['lat'], p['lon']) for p in next(e for e in load('river-line.json')['elements'] if 'geometry' in e)['geometry']]

rows = []
for name in ('landmarks.json', 'west-bank-paths.json'):
    for element in load(name)['elements']:
        tags = element.get('tags') or {}
        place = tags.get('name')
        if not place:
            continue
        at = centre(element)
        if at is None:
            continue
        lat, lon = at
        if not SOUTH <= lat <= NORTH:
            continue
        middle = river_lon(lat, RIVER)
        if middle is None:
            continue
        bank = 'west' if lon < middle else 'east'
        kind = tags.get('historic') or tags.get('tourism') or tags.get('amenity') or tags.get('leisure') or tags.get('highway') or tags.get('man_made') or tags.get('natural') or ''
        rows.append((lat, lon, bank, kind, place))

def arc_along_river(lat, lon):
    """How far along the river, in metres, the point nearest to this one lies.

    The promenade follows the water, so the distance between two places on the bank is measured on the
    centreline in data/river-line.json rather than in a straight line between them: a straight line cuts the
    bends, and the bends are the reason the bank is a kilometer long and not eight hundred metres.
    """
    best = None
    for i, ((la, oa), (lb, ob)) in enumerate(zip(RIVER, RIVER[1:])):
        dy, dx = lb - la, ob - oa
        span = dy * dy + dx * dx
        t = 0.0 if span == 0 else max(0.0, min(1.0, ((lat - la) * dy + (lon - oa) * dx) / span))
        py, px = la + t * dy, oa + t * dx
        d = math.hypot((lat - py) * 111320.0, (lon - px) * 111320.0 * math.cos(math.radians(lat)))
        if best is None or d < best[0]:
            before = sum(
                math.hypot((yb - ya) * 111320.0, (ob2 - oa2) * 111320.0 * math.cos(math.radians(ya)))
                for (ya, oa2), (yb, ob2) in zip(RIVER[:i], RIVER[1 : i + 1])
            )
            best = (d, before + t * math.hypot(dy * 111320.0, dx * 111320.0 * math.cos(math.radians(la))))
    return None if best is None else best[1]


seen = set()
for lat, lon, bank, kind, place in sorted(rows):
    key = place.lower()
    if key in seen:
        continue
    seen.add(key)
    along = arc_along_river(lat, lon)
    where = '     ?' if along is None else f'{along / 1000:6.3f}'
    print(f'{bank:5} {lat:.5f} {lon:.5f} {where} km  {kind:16} {place}')