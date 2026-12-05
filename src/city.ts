// The city we are riding towards. We are on the western bank looking west, so everything here is on our own
// side of the river: Centrum Nauki Kopernik close by, then the roofs of the city, then the old town, the
// castle and PKiN on the horizon. Three layers, because there are three distances, and each slides slower
// than the one in front of it. See research/NOTES.md for where each thing stands.

import { FAR_GROUND, SKY_BOTTOM, VIEW_GROUND, repeat } from './scenery';
import { W, bump, mix, rect, seeded } from './pixels';

const HAZE = '#a9bcc8'; // the wash of air between us and the horizon
const HAZE_DARK = '#8ba3b2';
const FAR_INK = '#6e8a9d'; // the horizon, still pale but darker than the air behind it, so silhouettes read
const MID_INK = '#8fa2a6';
const MID_DARK = '#75898f';
const STONE = '#cdc0a6';
const BRICK = '#a8705a';
const ROOF = '#b0604c';
const GREEN = '#4f9247';
const GREEN_DARK = '#356b3c';
const GLASS = '#8db7cb';
const GLASS_DARK = '#5d89a1';
const GLASS_LIT = '#f6d894';
const TRUNK = '#4a3a2a';

// ------------------------------------------------------------------------------------------------ the horizon

const FAR = 700; // one pass of the horizon; the whole ride only slides about 170 pixels of it

// A house with a stepped gable, the shape the old town is made of.
const gable = (ctx: CanvasRenderingContext2D, x: number, base: number, w: number, h: number, ink: string) => {
  rect(ctx, x, base - h, w, h, ink);
  const centre = x + Math.floor(w / 2);
  for (let half = Math.floor(w / 2) - 1; half >= 0; half--) {
    rect(ctx, centre - half, base - h - 1 - (Math.floor(w / 2) - 1 - half), half * 2 + 1, 1, ink);
  }
};

// The Palace of Culture and Science: the one tall thing on the western horizon, at 52.2318, 21.0058.
const pkin = (ctx: CanvasRenderingContext2D, x: number, ink: string) => {
  rect(ctx, x, FAR_GROUND - 19, 15, 19, ink);
  rect(ctx, x + 2, FAR_GROUND - 25, 11, 6, ink);
  rect(ctx, x + 4, FAR_GROUND - 29, 7, 4, ink);
  rect(ctx, x + 6, FAR_GROUND - 35, 3, 6, ink);
  rect(ctx, x + 7, FAR_GROUND - 38, 1, 3, ink);
  for (let i = 1; i < 14; i += 2) rect(ctx, x + i, FAR_GROUND - 17, 1, 15, mix(ink, HAZE, 0.5));
};

// The old town: a crowd of gabled houses and two church spires, west of the promenade. A crowd, not a
// wallpaper: the houses vary in width and height and leave gaps, so the skyline is not a row of identical teeth.
const oldTown = (ctx: CanvasRenderingContext2D, x0: number, ink: string) => {
  const roll = seeded(4242);
  let x = x0;
  for (let i = 0; i < 15; i++) {
    const w = 6 + Math.floor(roll() * 6);
    if (roll() < 0.22) {
      x += w + 3 + Math.floor(roll() * 5); // a gap: a square, or a street too narrow to see
      continue;
    }
    gable(ctx, x, FAR_GROUND, w, 4 + Math.floor(roll() * 7), roll() < 0.25 ? mix(ink, STONE, 0.3) : ink);
    x += w + 1 + Math.floor(roll() * 3);
  }
  // St Anne's and the Farny church, picking their way out of the crowd
  for (const [dx, tall] of [[62, 16], [176, 13]] as const) {
    const x = x0 + dx;
    const top = FAR_GROUND - tall;
    rect(ctx, x, top, 6, tall, mix(ink, '#3f4b57', 0.25));
    for (let j = 0; j < 5; j++) {
      const half = Math.floor((4 - j) / 2); // narrowing as it climbs: a spire, not a mushroom
      rect(ctx, x + 3 - half, top - 1 - j, half * 2 + 1, 1, mix(ink, '#3f4b57', 0.25));
    }
  }
};

// The Royal Castle, at the far end of Krakowskie Przedmieście, 52.2297, 21.0123.
const castle = (ctx: CanvasRenderingContext2D, x: number, ink: string) => {
  rect(ctx, x, FAR_GROUND - 9, 46, 9, ink);
  rect(ctx, x + 16, FAR_GROUND - 13, 14, 4, mix(ink, STONE, 0.3));
  rect(ctx, x + 19, FAR_GROUND - 17, 8, 4, ink);
  rect(ctx, x + 22, FAR_GROUND - 19, 2, 2, ink);
};

// The Słasko-Dąbrowski bridge, the next thing north along the bank: a low deck on concrete piers with a ramp
// climbing to it at either end. It is the last of the four names on the start menu, and the only one of them
// that is a shape rather than a street.
const bridge = (ctx: CanvasRenderingContext2D, x: number, ink: string) => {
  const deck = FAR_GROUND - 7;
  const pale = mix(ink, HAZE, 0.5);
  rect(ctx, x, deck, 132, 2, ink); // the deck, laid across the horizon
  rect(ctx, x, deck - 1, 132, 1, pale); // the parapet, catching what light there is
  for (let i = 10; i < 132; i += 26) rect(ctx, x + i, deck + 2, 5, FAR_GROUND - deck - 2, mix(ink, HAZE, 0.35)); // the piers
  for (let i = 0; i < 18; i++) {
    const up = 1 + Math.floor(i / 3); // the ramp on the near side, climbing to the deck
    rect(ctx, x - 18 + i, FAR_GROUND - up, 1, up, pale);
    const down = Math.max(1, 7 - Math.floor(i / 3)); // and the one on the far side, climbing away from it
    rect(ctx, x + 132 + i, FAR_GROUND - down, 1, down, pale);
  }
};

export const drawHorizon = (ctx: CanvasRenderingContext2D, scroll: number) => {
  // The air itself, from the foot of the sky down to where our own bank begins. Painted first, so that no row
  // of the picture is ever left bare and showing the page behind it.
  for (let y = SKY_BOTTOM; y < VIEW_GROUND + 4; y++) {
    rect(ctx, 0, y, W, 1, mix(HAZE, HAZE_DARK, (y - SKY_BOTTOM) / (VIEW_GROUND - SKY_BOTTOM + 4) + 0.1));
  }

  repeat(ctx, scroll * 0.1, FAR, (c, x) => {
    // low blocks all along the horizon, so the skyline is never empty between the sights
    const roll = seeded(31);
    for (let i = 0; i < 22; i++) {
      const bx = x + i * 32;
      const h = 4 + Math.floor(roll() * 8);
      if (roll() < 0.3) continue; // gaps, so the horizon is a skyline and not a wall
      rect(c, bx, FAR_GROUND - h, 20 + Math.floor(roll() * 8), h + 2, mix(HAZE, FAR_INK, 0.6));
    }
    oldTown(c, x + 20, FAR_INK);
    castle(c, x + 300, mix(FAR_INK, HAZE, 0.2));
    pkin(c, x + 430, mix(FAR_INK, HAZE, 0.1));
    bridge(c, x + 520, mix(FAR_INK, HAZE, 0.3));
    for (let i = 0; i < 9; i++) bump(c, x + 40 + i * 74, FAR_GROUND + 2, 22, 4 + (i % 3) * 2, mix(GREEN_DARK, HAZE, 0.45));
  });
};

// ------------------------------------------------------------------------------------------------ the roofs in between

const MID = 520; // one pass of the middle distance
const MID_GROUND = 58; // a little higher up the picture than our own bank, which is what puts it behind

export const drawMiddle = (ctx: CanvasRenderingContext2D, scroll: number) => {
  repeat(ctx, scroll * 0.18, MID, (c, x) => {
    const roll = seeded(77);
    // Blocks of flats and the odd office, with gaps between them: a skyline, not a fence. Widths, heights and
    // colours all wander, and every fourth one is taller than the rest so the line has a rhythm.
    let bx = x;
    for (let i = 0; i < 9; i++) {
      const w = 18 + Math.floor(roll() * 16);
      const tower = roll() < 0.24;
      const h = tower ? 18 + Math.floor(roll() * 10) : 7 + Math.floor(roll() * 7);
      if (roll() < 0.2) {
        bx += w + 8 + Math.floor(roll() * 10); // a gap: a street, or a courtyard too far to see into
        continue;
      }
      const ink = roll() < 0.3 ? mix(BRICK, HAZE, 0.32) : mix(MID_INK, HAZE, 0.1);
      rect(c, bx, MID_GROUND - h, w, h, ink);
      rect(c, bx - 1, MID_GROUND - h - 1, w + 2, 2, mix(ROOF, HAZE, 0.4)); // a roof line, so they read as buildings
      if (tower) rect(c, bx + Math.floor(w / 2) - 1, MID_GROUND - h - 4, 2, 3, mix(MID_DARK, HAZE, 0.2)); // a mast
      for (let row = MID_GROUND - h + 3; row < MID_GROUND - 2; row += 4) {
        for (let col = bx + 2; col < bx + w - 2; col += 5) rect(c, col, row, 2, 2, mix(MID_DARK, '#3c4650', 0.4));
      }
      bx += w + 2 + Math.floor(roll() * 6);
    }
    // and the parks and trees that fill the gaps between them, down to where our own bank begins
    for (let i = 0; i < 8; i++) {
      bump(c, x + 10 + i * 66, VIEW_GROUND + 2, 26, 12 + (i % 3) * 4, mix(GREEN_DARK, HAZE, 0.35));
      bump(c, x + 15 + i * 66, VIEW_GROUND + 1, 16, 9 + (i % 2) * 4, mix(GREEN, HAZE, 0.4));
    }
  });
};

// ----------------------------------------------------------------------------- the named places

// The west bank is not one sight and then a wall of flats. Going north the promenade passes, in this order and
// in no other: Markiewicz's viaduct, the caricature museum, Sigismund's column, the royal castle with its clock
// tower, the house with the pelican painted over the door, the archcathedral of St John, the old market, the
// mermaid, and the Barbican. Each one is a row of research/data/landmarks.json — the coordinates in the
// comments under each silhouette are that row's — and the order is their latitude from south to north, which is
// the order the bank gives them up: 52.24224, 52.24498, 52.24725, 52.24757, 52.24774, 52.24783, 52.24888,
// 52.24924, 52.24979, 52.25059. Diacritics are left out because the bitmap font in src/font.ts has no Ś and no
// Ó, only A to Z. The name of whichever one is passing is returned from drawLandmarks, and src/ui.ts writes it
// in the sky: a silhouette with no name is decoration, and this stretch of the river is the point of the page.
type Landmark = { name: string; draw: (c: CanvasRenderingContext2D, x: number) => void };

// Wiadukt Markiewicza, 52.24224 21.01939: the railway viaduct that comes down to the river just north of
// Centrum Nauki Kopernik, six arches of it against the sky.
const viaduct = (c: CanvasRenderingContext2D, x: number) => {
  const deck = MID_GROUND - 15;
  const ink = mix(MID_DARK, HAZE, 0.15);
  rect(c, x, deck, 62, 3, ink);
  rect(c, x, deck, 62, 1, mix(ink, '#ffffff', 0.25)); // the parapet, catching the light
  for (let i = 0; i < 62; i += 16) {
    rect(c, x + i, deck + 3, 6, MID_GROUND - deck - 3, mix(ink, HAZE, 0.2)); // the pier
    rect(c, x + i + 6, deck + 3, 10, 2, mix(ink, HAZE, 0.35)); // and the arch springing out of it
  }
};

// Muzeum Karykatury, 52.24498 21.01316: a low museum with a pediment, in the square by the castle gate.
const gallery = (c: CanvasRenderingContext2D, x: number) => {
  rect(c, x, MID_GROUND - 12, 26, 12, mix(STONE, HAZE, 0.25));
  rect(c, x - 1, MID_GROUND - 14, 28, 2, mix(ROOF, HAZE, 0.35));
  rect(c, x + 8, MID_GROUND - 18, 10, 4, mix(STONE, HAZE, 0.2)); // the pediment on the roof
  for (let i = 0; i < 3; i++) rect(c, x + 4 + i * 8, MID_GROUND - 9, 3, 5, mix(MID_DARK, '#3c4650', 0.4));
};

const church = (c: CanvasRenderingContext2D, x: number) => {
  rect(c, x, MID_GROUND - 12, 18, 12, mix(STONE, HAZE, 0.3));
  rect(c, x + 12, MID_GROUND - 20, 7, 20, mix(STONE, HAZE, 0.2)); // the tower, at the east end
  rect(c, x + 13, MID_GROUND - 24, 5, 4, mix(STONE, HAZE, 0.1));
  rect(c, x + 14, MID_GROUND - 27, 3, 3, mix(MID_DARK, '#3f4b57', 0.3)); // and its spire
  rect(c, x + 3, MID_GROUND - 8, 3, 5, mix(MID_DARK, '#3c4650', 0.4));
};

const column = (c: CanvasRenderingContext2D, x: number) => {
  rect(c, x - 4, MID_GROUND - 5, 14, 5, mix(STONE, HAZE, 0.3)); // the pedestal
  rect(c, x + 1, MID_GROUND - 22, 3, 17, mix(STONE, HAZE, 0.15)); // the shaft
  rect(c, x, MID_GROUND - 25, 5, 3, mix(STONE, HAZE, 0.05)); // the figure Sigismund rides on top
  rect(c, x + 2, MID_GROUND - 27, 1, 2, mix(STONE, HAZE, 0.05));
};

const clockTower = (c: CanvasRenderingContext2D, x: number) => {
  rect(c, x, MID_GROUND - 24, 10, 24, mix(BRICK, HAZE, 0.3));
  rect(c, x - 1, MID_GROUND - 26, 12, 2, mix(ROOF, HAZE, 0.3));
  rect(c, x + 3, MID_GROUND - 21, 4, 4, GLASS_LIT); // the clock face, lit against the brick
  rect(c, x + 4, MID_GROUND - 20, 2, 2, '#6b5a33');
  rect(c, x + 2, MID_GROUND - 30, 6, 4, mix(ROOF, HAZE, 0.3)); // the spire over it
  rect(c, x + 4, MID_GROUND - 33, 2, 3, mix(ROOF, HAZE, 0.3));
};

// The Kamienica Pod Pelikanem, 52.24782 21.01312: a gabled house with a pelican hanging over the door. It is
// the only pelican in Warsaw's data that is not a mistake, and it gets a sign with one on.
const pelicanHouse = (c: CanvasRenderingContext2D, x: number) => {
  gable(c, x, MID_GROUND, 16, 13, mix(BRICK, HAZE, 0.25));
  for (let row = MID_GROUND - 10; row < MID_GROUND - 2; row += 4) rect(c, x + 4, row, 8, 2, mix(MID_DARK, '#3c4650', 0.4));
  rect(c, x + 16, MID_GROUND - 13, 1, 7, mix(TRUNK, HAZE, 0.2)); // the arm the sign hangs from
  rect(c, x + 13, MID_GROUND - 12, 8, 7, mix(TRUNK, HAZE, 0.5)); // the board, in a frame dark enough to read
  rect(c, x + 14, MID_GROUND - 11, 6, 5, '#e9eff1');
  rect(c, x + 15, MID_GROUND - 10, 3, 2, '#22262b'); // a bird painted on it
  rect(c, x + 17, MID_GROUND - 9, 3, 1, '#e8703a'); // beak first
};

// Stary Rynek, 52.24924 21.01221: the old market, a square ringed by gabled houses with the town hall tower
// rising above them. From across the water it is a row of peaks and one tower over the row.
const market = (c: CanvasRenderingContext2D, x: number) => {
  gable(c, x, MID_GROUND, 13, 10, mix(BRICK, HAZE, 0.3));
  gable(c, x + 14, MID_GROUND, 12, 12, mix(STONE, HAZE, 0.22));
  gable(c, x + 27, MID_GROUND, 11, 9, mix(BRICK, HAZE, 0.35));
  rect(c, x + 39, MID_GROUND - 18, 8, 18, mix(STONE, HAZE, 0.2)); // the town hall
  rect(c, x + 38, MID_GROUND - 20, 10, 2, mix(ROOF, HAZE, 0.3));
  rect(c, x + 41, MID_GROUND - 24, 4, 4, mix(ROOF, HAZE, 0.25));
  for (let i = 0; i < 3; i++) rect(c, x + 3 + i * 13, MID_GROUND - 7, 3, 4, mix(MID_DARK, '#3c4650', 0.4));
};

const midCastle = (c: CanvasRenderingContext2D, x: number) => {
  rect(c, x, MID_GROUND - 10, 40, 10, mix(STONE, HAZE, 0.2));
  rect(c, x, MID_GROUND - 11, 40, 1, mix(ROOF, HAZE, 0.3));
  rect(c, x + 14, MID_GROUND - 20, 10, 10, mix(STONE, HAZE, 0.1)); // the tower
  rect(c, x + 13, MID_GROUND - 22, 12, 2, mix(ROOF, HAZE, 0.25));
  rect(c, x + 17, MID_GROUND - 26, 4, 4, mix(ROOF, HAZE, 0.25));
  for (let i = 3; i < 40; i += 6) rect(c, x + i, MID_GROUND - 7, 2, 3, mix(MID_DARK, '#3c4650', 0.45));
};

// The Syrenka, 52.24979 21.01217: bronze on a stone column at the foot of the old town, sword up and shield on
// her arm. At ten pixels wide she is a shape, but it is the right shape, and Warsaw knows it.
const mermaid = (c: CanvasRenderingContext2D, x: number) => {
  const bronze = mix('#7a6a44', HAZE, 0.25);
  rect(c, x - 2, MID_GROUND - 4, 12, 4, mix(STONE, HAZE, 0.3)); // the pedestal
  rect(c, x + 2, MID_GROUND - 14, 4, 10, mix(STONE, HAZE, 0.2)); // the column
  rect(c, x + 1, MID_GROUND - 16, 6, 2, mix(STONE, HAZE, 0.15)); // and its capital
  rect(c, x + 2, MID_GROUND - 22, 4, 6, bronze); // the figure
  rect(c, x + 3, MID_GROUND - 24, 2, 2, bronze); // her head
  rect(c, x + 6, MID_GROUND - 26, 1, 5, bronze); // the sword, raised
  rect(c, x, MID_GROUND - 20, 2, 4, bronze); // and the shield on the other arm
};

// The Barbican, 52.25059 21.01018: a gatehouse with two round towers and a semicircular curtain, the last
// defence of the old town. Brick, with a dark arch through it.
const barbican = (c: CanvasRenderingContext2D, x: number) => {
  const brick = mix(BRICK, HAZE, 0.28);
  rect(c, x, MID_GROUND - 9, 24, 9, brick); // the curtain wall
  rect(c, x - 3, MID_GROUND - 12, 7, 12, brick); // the tower on the left
  rect(c, x + 20, MID_GROUND - 12, 7, 12, brick); // and on the right
  rect(c, x - 4, MID_GROUND - 14, 9, 2, mix(ROOF, HAZE, 0.3)); // conical caps, a pixel too small to cone
  rect(c, x + 19, MID_GROUND - 14, 9, 2, mix(ROOF, HAZE, 0.3));
  rect(c, x + 9, MID_GROUND - 6, 6, 6, mix(MID_DARK, '#3c4650', 0.5)); // the gate, open on the river side
  rect(c, x + 10, MID_GROUND - 7, 4, 1, mix(MID_DARK, '#3c4650', 0.5));
};

const LANDMARKS: Landmark[] = [
  { name: 'WIADUKT MARKIEWICZA', draw: viaduct }, // 52.24224
  { name: 'MUSEUM KARYKATURY', draw: gallery }, // 52.24498
  { name: 'KOLUMNA ZYGMUNTA', draw: column }, // 52.24725
  { name: 'ZAMEK KROLEWSKI', draw: midCastle }, // 52.24757
  { name: 'WIEZA ZEGAROWA', draw: clockTower }, // 52.24774
  { name: 'POD PELIKANEM', draw: pelicanHouse }, // 52.24783
  { name: 'KATEDRA SW JANA', draw: church }, // 52.24888
  { name: 'RYNEK STAREGO MIASTA', draw: market }, // 52.24924
  { name: 'SYRENKA', draw: mermaid }, // 52.24979
  { name: 'BARBAKAN', draw: barbican }, // 52.25059
];

// Where each landmark stands, in world pixels along the promenade, one lap of LAND_CYCLE apart. The lap is long
// because a sight every few seconds would be a fairground, not a city, but ten of them in it leaves one every
// hundred pixels of the picture, which is about the width of a good view.
const LAND_CYCLE = 5400;
const LAND_STEP = LAND_CYCLE / LANDMARKS.length;

// Centrum Nauki Kopernik stands on our own bank and is drawn in front of the far city, and it is a hundred and
// forty pixels of glass. A silhouette behind it is a roof peeking over a roofline, so it does not get a name:
// the words would be pointing at nothing. This is the same placement drawView uses, worked out without drawing.
const behindTheGlassFront = (centre: number, scroll: number) => {
  const shift = (((scroll * 0.28) % NEAR) + NEAR) % NEAR;
  for (let x = -shift; x < W; x += NEAR) {
    if (centre >= x + 16 && centre <= x + 154) return true; // the low wing towards the water, then the front
  }
  return false;
};

// The silhouettes, and the name of the one that is passing in front of us, where it is on the picture and how
// close to the middle it is, so src/ui.ts can put the words over the sight they belong to instead of over
// whatever happens to be in the middle of the sky.
export const drawLandmarks = (ctx: CanvasRenderingContext2D, scroll: number): { name: string; near: number } | null => {
  let passing: { name: string; near: number } | null = null;
  LANDMARKS.forEach((landmark, i) => {
    const world = i * LAND_STEP;
    const lap = Math.round((scroll - world) / LAND_CYCLE);
    const x = Math.round((world + lap * LAND_CYCLE - scroll) * 0.18);
    if (x < -90 || x > W + 90) return;
    landmark.draw(ctx, x);
    const near = 1 - Math.min(1, Math.abs(x + 18 - W / 2) / (W * 0.45));
    if (near > 0.2 && !behindTheGlassFront(x + 18, scroll) && (passing === null || near > passing.near)) {
      passing = { name: landmark.name, near };
    }
  });
  return passing;
};

// ------------------------------------------------------------------------------------------------ our own bank

const NEAR = 760; // one pass of the bank we are riding along

// Centrum Nauki Kopernik: a long glass front, low at the river end, at 52.2402, 21.0365.
const kopernik = (ctx: CanvasRenderingContext2D, x: number) => {
  const base = VIEW_GROUND;
  const w = 124;
  const top = base - 26;
  rect(ctx, x - 14, base - 14, 14, 14, GLASS_DARK); // the low wing towards the water
  rect(ctx, x - 14, base - 15, 14, 1, mix(GLASS, '#ffffff', 0.4));
  rect(ctx, x, top, w, 26, GLASS);
  rect(ctx, x, top, w, 2, mix(GLASS, '#ffffff', 0.55)); // the roof edge, catching the sun
  rect(ctx, x, top + 2, w, 1, GLASS_DARK);
  for (let i = 3; i < w; i += 4) rect(ctx, x + i, top + 3, 1, 20, GLASS_DARK);
  for (let i = 2; i < w - 4; i += 8) rect(ctx, x + i, base - 9, 4, 6, GLASS_LIT); // the lit ground floor
  rect(ctx, x, base - 2, w, 2, '#6b7a80');
  rect(ctx, x + w - 30, top + 6, 22, 4, '#e9eff1'); // the sign, unreadable at this size on purpose
};

const nearTree = (ctx: CanvasRenderingContext2D, x: number, tall: number) => {
  bump(ctx, x, VIEW_GROUND + 3, 20, tall, GREEN_DARK);
  bump(ctx, x - 1, VIEW_GROUND + 2, 14, tall - 2, GREEN);
  rect(ctx, x - 1, VIEW_GROUND - 1, 2, 4, TRUNK);
};

export const drawView = (ctx: CanvasRenderingContext2D, scroll: number) => {
  repeat(ctx, scroll * 0.28, NEAR, (c, x) => {
    kopernik(c, x + 30);
    for (let i = 0; i < 5; i++) nearTree(c, x + 178 + i * 26, 11 + (i % 3) * 3);
    // the blocks that grew up beside the science centre
    for (let i = 0; i < 4; i++) {
      const bx = x + 330 + i * 46;
      const h = 15 + Math.floor(seeded(900 + i)() * 9);
      rect(c, bx, VIEW_GROUND - h, 34, h, i % 2 === 0 ? mix(STONE, HAZE, 0.3) : mix(BRICK, HAZE, 0.25));
      rect(c, bx - 1, VIEW_GROUND - h - 1, 36, 2, ROOF);
      for (let row = VIEW_GROUND - h + 3; row < VIEW_GROUND - 3; row += 4) {
        for (let col = bx + 3; col < bx + 31; col += 5) rect(c, col, row, 2, 2, mix(HAZE_DARK, '#2f3a44', 0.3));
      }
    }
    for (let i = 0; i < 6; i++) nearTree(c, x + 540 + i * 30, 12 + (i % 3) * 2);
    nearTree(c, x + 730, 14);
  });
};