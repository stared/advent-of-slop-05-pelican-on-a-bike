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

## The names on the start menu

Seven of them, all on the left bank and all in the data rather than in memory, spaced by how far apart they
really are along the water. `research/spots.py` is the list: it walks every named element in
`data/landmarks.json` and `data/west-bank-paths.json`, works out its centre, and prints the ones on the west
bank in the reach the ride covers, from south to north, with the distance along the river's centreline.

| menu name | what it is | latitude |
|---|---|---|
| GRZYMALA-SIEDLECKIEGO | Bulwar Bohdana Grzymały-Siedleckiego, a riverside pedestrian way | 52.24022 |
| KOPERNIK | Centrum Nauki Kopernik, the science centre | 52.24185 |
| BULWAR PATTONA | Bulwar generała George'a Smitha Pattona | 52.24250 |
| SKWER CUBRY | Skwer Kapitana Stanisława Skibniewskiego "Cubryny", the square named for the cyclist | 52.24273 |
| OGROD BUW | Ogród BUW (Dolny), the lower garden of the university library | 52.24340 |
| KLADKA ABAKANOWICZ | Kładka pieszo-rowerowa im. Magdaleny Abakanowicz, 452 m, opened 2024 | 52.24667 |
| SLASKO BRIDGE | Most Śląsko-Dąbrowski, the bridge at the north of the reach | 52.24926 |

The distances between them (`from` in `src/world.ts`) are the straight-line distances from the first place to
each one, at the five centimetres to the pixel the page rides on. Straight lines cut the bends, so they are a
little short of the promenade; the order and the rough spacing are the real ones. The river's centreline in
`data/river-line.json` stops at 52.24888, so anything further north is placed by its coordinates alone.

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
research/spots.py                     # data/*.json -> every named place on the west bank, south to north
research/map.py                        # data/*.json -> the renders in img/
research/sprite.py src/bird.ts /tmp/bird.png 12   # the pelican, drawn on its own
research/shots.sh                      # twelve screenshots of the running page
```

`fetch-osm.sh` walks a list of Overpass mirrors and checks the *answer*, not the status code: one of them replies
`200` with an empty result and a fabricated timestamp, which is worse than an error because it looks like data.
Every file in `data/` is the raw reply, unedited.
