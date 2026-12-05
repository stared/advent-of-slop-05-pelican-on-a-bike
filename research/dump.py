"""Turn the raw Overpass answers into something readable, and settle which bank each thing is on.

The Vistula is one long way (61133499, `waterway=river`). A point is on the west bank when its longitude is
smaller than the river's longitude at that latitude -- nothing here is decided from memory.

    uv run research/dump.py
"""

import json
import math
import os

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, 'data')


def load(name):
    with open(os.path.join(DATA, name)) as fh:
        return json.load(fh)


def river_line():
    for element in load('river-line.json')['elements']:
        geometry = element.get('geometry')
        if geometry:
            return [(p['lat'], p['lon']) for p in geometry]
    raise SystemExit('no river geometry')


RIVER = river_line()


def river_lon(lat):
    """Where the middle of the river is at this latitude, or None if the line does not reach it."""
    for (la, oa), (lb, ob) in zip(RIVER, RIVER[1:]):
        if la <= lat <= lb or lb <= lat <= la:
            return oa + (lat - la) / (lb - la) * (ob - oa)
    return None


def bank(lat, lon):
    middle = river_lon(lat)
    if middle is None:
        return '?'
    if abs(lon - middle) < 0.0025:
        return 'river'
    return 'west' if lon < middle else 'east'


def haversine(a, b):
    p1, p2 = math.radians(a[0]), math.radians(b[0])
    dp, dl = p2 - p1, math.radians(b[1] - a[1])
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 6371008.8 * 2 * math.asin(math.sqrt(h))


def way_length(points):
    return sum(haversine(a, b) for a, b in zip(points, points[1:]))


def main():
    landmarks = []
    for element in load('landmarks.json')['elements']:
        tags = element.get('tags', {})
        centre = element.get('center')
        name = tags.get('name')
        if centre is None or not name:
            continue
        lat, lon = centre['lat'], centre['lon']
        kind = tags.get('tourism') or tags.get('historic') or tags.get('man_made') or tags.get('amenity') or ''
        landmarks.append((abs(lat - 52.2418) + abs(lon - 21.030) * 0.6, bank(lat, lon), lat, lon, name, kind, tags))
    landmarks.sort(key=lambda row: row[0])

    with open(os.path.join(HERE, 'landmarks.tsv'), 'w') as fh:
        fh.write('bank\tlat\tlon\tname\tkind\n')
        for _, side, lat, lon, name, kind, _ in landmarks:
            fh.write(f'{side}\t{lat:.6f}\t{lon:.6f}\t{name}\t{kind}\n')

    with open(os.path.join(HERE, 'landmarks.md'), 'w') as fh:
        fh.write('# Landmarks near the ride, by distance from Centrum Nauki Kopernik\n\n')
        fh.write('Bank is decided against the Vistula centreline in `data/river-line.json`, not from memory.\n\n')
        fh.write('| bank | lat | lon | name | kind |\n|---|---|---|---|---|\n')
        for _, side, lat, lon, name, kind, _ in landmarks[:120]:
            fh.write(f'| {side} | {lat:.5f} | {lon:.5f} | {name} | {kind} |\n')

    paths = []
    for file, which in (('west-bank-paths.json', 'west'), ('east-bank-paths.json', 'east')):
        for element in load(file)['elements']:
            geometry = element.get('geometry')
            tags = element.get('tags', {})
            if not geometry or len(geometry) < 2:
                continue
            points = [(p['lat'], p['lon']) for p in geometry]
            length = way_length(points)
            if length < 60:
                continue
            sides = {bank(lat, lon) for lat, lon in points}
            paths.append((length, which, tags.get('name') or '(unnamed)', tags.get('highway', ''),
                          sorted(sides), points))
    paths.sort(reverse=True)

    with open(os.path.join(HERE, 'paths.md'), 'w') as fh:
        fh.write('# Paths and parks along the river, longest first\n\n')
        fh.write('| m | side | name | highway | touches |\n|---|---|---|---|---|\n')
        for length, which, name, highway, sides, _ in paths[:60]:
            fh.write(f'| {length:.0f} | {which} | {name} | {highway} | {", ".join(sides)} |\n')

    print(f'{len(landmarks)} landmarks, {len(paths)} paths')
    for length, which, name, highway, sides, _ in paths[:12]:
        print(f'  {length:7.0f} m  {which}  {name[:44]:44s} {highway}')


if __name__ == '__main__':
    main()