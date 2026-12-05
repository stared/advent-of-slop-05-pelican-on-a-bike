# Notes: what is real, and where the evidence is

Everything on the page is drawn from hand, but the *arrangement* of it is taken from OpenStreetMap, and every
claim here points at a file in this directory so it can be checked without taking my word for it.

The page is the **western (left) bank** of the Vistula, riding **north** past Centrum Nauki Kopernik, with the
camera out over the water looking **west**. So the bands, nearest to the camera first, are: the river, the
promenade we ride, the bank we are on, the roofs in between, and the city on the horizon.

## Which bank is which

`data/river-line.json` is the Vistula's centreline, pulled by id:

```
way(61133499); out geom;
```

`dump.py` walks that line and decides, for every landmark and every path, whether it falls to the left or the
right of it going north. That is why the table in `landmarks.md` has a `bank` column at all, and why a few rows
read `?` — those are far enough from the reach of the river in this stretch that the test does not commit.

The renders settle it by eye: `img/west-bank-osm.png` and `img/west-bank-sat.png` show the promenade, the trees
and Centrum Nauki Kopernik on one side of the water; `img/east-bank-sat.png` shows the other.

## The four names on the start menu

Each is a real place on the left bank, and each is in the data rather than in memory.

| menu name | what it is | where the evidence is |
|---|---|---|
| KOPERNIK | Centrum Nauki Kopernik, the science centre, 52.24185 21.02864 | `data/landmarks.json`, row in `landmarks.md`, drawn in `src/city.ts` as `kopernik()` |
| CUBRA SQUARE | Skwer Kapitana Stanisława Skibniewskiego "Cubryny", 532 m of it on the west bank | `data/west-bank-paths.json`, row in `paths.md` |
| PATTON BULWAR | Bulwar generała George'a Smitha Pattona, 737 m of pedestrian way, tagged `river, west` | `data/west-bank-paths.json`, row in `paths.md` |
| SLASKO BRIDGE | Most Śląsko-Dąbrowski, 52.24926 21.02197, the bridge north of the science centre | `data/landmarks.json`, row in `landmarks.md`, drawn in `src/city.ts` as `bridge()` |

The distances along the promenade that the stages are spaced by (`from` in `src/world.ts`) are picked so the four
names sit in the order you actually meet them going north: the science centre first, then Cubra's square, then
Patton's bulwar, then the bridge.

## The things on the horizon

Looking west from the bank you do see, in this order, the old town, the Royal Castle and the Palace of Culture
and Science. Their coordinates are in `data/landmarks.json` and they are drawn in `src/city.ts` at the heights
they deserve: PKiN is by far the tallest thing for miles, the castle is a long low block with a tower, and the
old town is a crowd of gables with two spires picking their way out of it.

`img/kopernik-osm.png` and `img/kopernik-sat.png` are the science centre itself, from the map and from satellite.
`img/castle-sat.png` and `img/region-osm.png` are the rest of the bank.

## The route

`data/route-foot.json`, `data/route-bike.json` and `data/route-bike-nb.json` are Valhalla's answers for
Castle Square → past Kopernik → Poniatowski bridge, on foot and by bike, and then the same ride backwards. They
are kept because the question worth asking was whether a router agrees that there is a continuous path along the
water, or whether it throws you onto Wisłostrada. The page does not use them; the promenade is drawn from the
band constants in `src/scenery.ts` instead. They are here so the next person who wonders can check.

## What is not real

The pelican. The bicycles. The cones, the puddles, the pigeons, the bins, the kick-scooters and the potholes.
The boats. None of those are in OpenStreetMap, and the potholes in particular are a licence taken with the
promenade, which is in good repair.

The scale is a licence too: `M_PER_PX = 0.05` in `src/main.ts` means one pixel of picture is five centimetres of
promenade, so the 240-pixel-wide frame is twelve metres of path. The landmarks are at their true bearings and
their true order; they are not at their true distances.

## Reproducing any of it

```sh
research/fetch-osm.sh                  # every pull, into data/
research/dump.py                       # data/*.json -> landmarks.tsv, landmarks.md, paths.md
research/map.py                        # data/*.json -> the renders in img/
research/sprite.py src/bird.ts /tmp/bird.png 12   # the pelican, drawn on its own
research/shots.sh                      # twelve screenshots of the running page
```

`fetch-osm.sh` walks a list of Overpass mirrors and checks the *answer*, not the status code: one of them replies
`200` with an empty result and a fabricated timestamp, which is worse than an error because it looks like data.
Every file in `data/` is the raw reply, unedited.
