# Pelican on a bike

A pixel pelican rides a bicycle north along the western bank of the Vistula in Warsaw, past Centrum Nauki
Kopernik, with the river on its right and the far bank across the water. Up and down change lane, left and
right change speed, and any arrow picks the starting point on the menu; the odometer counts kilometres. Three
hearts, and a bump costs one. A hundred coins buy a fourth. On a touch screen the four arrows in the corner
are tappable, and the outer fifth of the picture on each side slows or speeds the ride, so a finger can do
everything a keyboard can.

The picture is 240 by 135 pixels, drawn one pixel at a time on a canvas and scaled up to fill the window, so
every letter on the screen — the odometer, the hearts, the speed meter, the menu — is a bitmap glyph and not
smooth DOM text.

**Play:** <https://stared.github.io/advent-of-slop-05-pelican-on-a-bike/>

## Sources

Nothing is sampled from anywhere. Every pixel is drawn by hand in TypeScript, and the only thing taken from
outside is the *arrangement*: which way the bank faces, what is on the horizon, and the order the places come
in going north. That came from OpenStreetMap, and [research/NOTES.md](research/NOTES.md) says which file each
claim rests on.

| what | where it came from |
|---|---|
| the Vistula's centreline, to decide which bank is which | `research/data/river-line.json`, Overpass way `61133499` |
| the landmarks and their coordinates | `research/data/landmarks.json`, 138 ways in a box round the bank |
| the paths on the west bank, 497 of them | `research/data/west-bank-paths.json` |
| the paths on the east bank, for contrast | `research/data/east-bank-paths.json` |
| the bridges | `research/data/bridges.json` |
| three routed lines along the promenade, on foot and by bike | `research/data/route-*.json`, Valhalla |
| eight map renders, to settle the bank by eye | `research/img/*.png`, from `research/map.py` |

The seven names on the start menu are real places on the left bank, south to north along the promenade:
Bulwar Bohdana Grzymały-Siedleckiego, Centrum Nauki Kopernik, Bulwar generała George'a Smitha Pattona, Skwer
Kapitana Stanisława Skibniewskiego "Cubryny", Ogród BUW, the footbridge of Magdalena Abakanowicz, and most
Śląsko-Dąbrowski. `research/spots.py` lists every named thing on that bank with its coordinates and how far
along the river it lies, which is where the order and the spacing come from. On the horizon, looking west, are
the old town, the Royal Castle and the Palace of Culture and Science, in that order of height.

What is *not* real: the pelican, the bicycle, the cones, the bins, the pigeons, the puddles, the potholes, the
kick-scooters and the boats. The scale is a licence too — one pixel of picture is five centimetres of
promenade, so the frame is twelve metres of path. The landmarks are at their true bearings and their true
order; they are not at their true distances.

## How it was made

Made on 5 December 2026 by [Qwen4-35B-A3B](https://opencode.ai) running as an agent in
[OpenCode](https://opencode.ai), driving a headless Chrome to photograph its own work as it went. Roughly
**215k tokens** in and out across the session, most of it screenshots read back and argued with.

The long version, for anyone who wants to know how a bird gets drawn:

- **The bird is a picture, not a program.** Every attempt to grow the pelican out of brushes and discs came
  out as a bag of worms — the shapes were right in the code and wrong on the screen, because a brush at this
  size is a blob and a blob is not a pelican. So `src/bird.ts` is now a 44 by 23 character map, one character
  per pixel, and the outline is computed around whatever is not a dot. `research/sprite.py` renders it on its
  own so it can be argued with at 16× without running the game.
- **The path is a ground plane, not a band of colour.** The one thing that says so is perspective: every paving
  joint converges on a vanishing point above the top of the picture, and the grit and the stains are pushed
  through the same fan so they slide with the slabs instead of floating over them.
- **Things on the path go through the same fan.** A cone drawn at its own x slides across the slabs, because
  the slabs nearer the camera scroll faster than the ones farther away; so every obstacle is pushed through the
  fan the paving is drawn through, and the collision test runs backwards through it to find where the rider
  actually meets it. Each one also has a size of its own, most of them small and a few nearly twice that, and
  the only thing on the promenade that moves by itself is the pigeon, which hops.
- **The bank was a frieze and is now planting.** Five identical trees on a fixed grid read as a pattern printed
  on a wall. Each tree is laid down once at its own depth now, and the depth decides its size and its haze.
- **No lane markings.** Three lanes are implied by where things stand and by how big they are; nothing is
  drawn to say so, because a line down the middle of a promenade would be a lane and there are no lanes.
- **The interface is pixels too.** `src/font.ts` is a 5 by 7 uppercase bitmap font and every string on the
  screen goes through it.

### Commands

```sh
pnpm install
pnpm dev                              # http://localhost:5173/
pnpm build                            # typecheck and build to dist/
research/fetch-osm.sh                 # every pull, into research/data/
research/dump.py                      # data/*.json -> landmarks.md, paths.md
research/spots.py                    # data/*.json -> the named places on the west bank, south to north
research/map.py                       # data/*.json -> the renders in research/img/
research/sprite.py src/bird.ts /tmp/bird.png 12   # the pelican, on its own
research/shots.sh                     # twelve screenshots of the running page
```

The page takes a few query parameters that are only for photographing it: `?play` starts the ride, `&t=<s>`
warms the clock forward so a shot lands mid-promenade, `&stage=N` picks a starting point, `&kmh=<n>` sets the
lever, and `&free=1` bumps without spending a heart, so the shots are pictures of the ride and not a score.
