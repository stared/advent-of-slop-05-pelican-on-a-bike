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