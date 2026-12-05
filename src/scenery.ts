// Everything behind and around the road. We are riding the *western* (left) bank of the Vistula, under
// Centrum Nauki Kopernik, so the water is in front of us and the far shore is Praga on the eastern bank:
// low, green, with the railway on its embankment and the Wedel chimneys. Nothing across the water is from
// the old town — that is on our side, behind the camera. See research/NOTES.md for where each thing is.
//
// Each layer slides at its own speed, which is what makes a flat picture look like it has depth.

import { H, W, bump, mix, rect, seeded } from './pixels';

export const HORIZON = 54; // where the far bank stops and the sky begins
export const WATER_TOP = 56;
export const WATER_BOTTOM = 84;
export const RAIL_TOP = 84; // the railing at the water's edge, on our bank
export const LAWN_TOP = 88; // the grass strip between the railing and the path
export const PATH_TOP = 96; // where the promenade starts; the rider is on it
// Where the wheels touch down, one for each of the three implied lanes. Nothing about them is drawn: the
// position of a thing on this strip is the whole of the message.
export const LANES = [106, 117, 128];

const SKY_TOP = '#2b74bf';
const SKY_LOW = '#a9d8ee';
const SUN = '#fff4c9';
const CLOUD = '#eaf7ff';
const CLOUD_SHADE = '#c6e2f2';

const HAZE = '#93b6c8'; // buildings a river away, washed out by the heat
const HAZE_DARK = '#7ba1b6';
const STONE = '#cdb79b';
const BRICK = '#a86a52';
const BRICK_DARK = '#8a5340';
const WHITE = '#eef2f0';
const GLASS = '#8fb6c9';
const GREEN = '#4c8a4a';
const GREEN_DARK = '#356a3c';
const GRASS = '#5aa04f';
const TARMAC = '#6d7178';
const TARMAC_DARK = '#5b5f66';

// A layer of things that repeats every `wide` pixels. Drawing it twice is enough to fill the screen.
const repeat = (
  ctx: CanvasRenderingContext2D,
  offset: number,
  wide: number,
  draw: (ctx: CanvasRenderingContext2D, x: number) => void,
) => {
  const shift = ((offset % wide) + wide) % wide;
  for (let x = -shift; x < W; x += wide) draw(ctx, x);
};

// --------------------------------------------------------------------------------------------- sky

// A disc of pixels, row by row: arcs come out smooth, and smooth is not allowed here.
const disc = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, ink: string) => {
  for (let y = -r; y <= r; y++) {
    const half = Math.round(Math.sqrt(Math.max(0, r * r - y * y)));
    rect(ctx, cx - half, cy + y, half * 2 + 1, 1, ink);
  }
};

export const drawSky = (ctx: CanvasRenderingContext2D, time: number, scroll: number) => {
  for (let y = 0; y < HORIZON; y++) rect(ctx, 0, y, W, 1, mix(SKY_TOP, SKY_LOW, (y / HORIZON) ** 1.4));

  const sunX = 200;
  const sunY = 16;
  disc(ctx, sunX, sunY, 11, mix(SUN, SKY_LOW, 0.72));
  disc(ctx, sunX, sunY, 8, mix(SUN, SKY_LOW, 0.38));
  disc(ctx, sunX, sunY, 6, SUN);

  repeat(ctx, scroll * 0.04 - time * 1.5, 160, (c, x) => {
    cloud(ctx, x + 24, 13);
    cloud(ctx, x + 100, 26);
  });
};

const cloud = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
  bump(ctx, x + 6, y + 4, 14, 5, CLOUD);
  bump(ctx, x + 15, y + 4, 11, 6, CLOUD);
  bump(ctx, x - 2, y + 4, 9, 3, CLOUD);
  rect(ctx, x - 5, y + 3, 26, 2, CLOUD_SHADE);
};

// --------------------------------------------------------------------------------------------- the far bank

const BLOCK = 900; // one pass of the far shore

const windows = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, ink: string) => {
  const roll = seeded(x * 31 + y * 7 + w);
  for (let row = y; row < y + h - 1; row += 3) {
    for (let col = x + 1; col < x + w - 1; col += 3) {
      if (roll() < 0.5) rect(ctx, col, row, 1, 1, ink);
    }
  }
};

const block = (ctx: CanvasRenderingContext2D, x: number, w: number, h: number, body: string) => {
  rect(ctx, x, HORIZON - h, w, h, body);
  rect(ctx, x + w - 1, HORIZON - h, 1, h, HAZE_DARK);
  rect(ctx, x, HORIZON - h, w, 1, mix(body, '#ffffff', 0.25));
  windows(ctx, x, HORIZON - h + 2, w, h - 2, mix(body, HAZE_DARK, 0.6));
};

// The eastern bank, which is what the water hides from us: Praga. The far bank only slides about 280 pixels
// over the whole thirty seconds, so everything worth seeing has to sit in the first 520 of the block.
const eastBank = (ctx: CanvasRenderingContext2D, x0: number) => {
  const roll = seeded(777);

  // Slabs and tenements, well back from the water.
  for (let i = 0; i < 9; i++) {
    const x = x0 + 12 + i * 56;
    block(ctx, x, 13 + Math.floor(roll() * 11), 12 + Math.floor(roll() * 13), i % 3 === 0 ? HAZE_DARK : mix(STONE, HAZE_DARK, 0.45));
  }

  // The Wedel chocolate factory: red brick and two chimneys, at 52.2463, 21.0513.
  const wx = x0 + 300;
  rect(ctx, wx, HORIZON - 15, 40, 15, BRICK);
  rect(ctx, wx, HORIZON - 17, 40, 2, BRICK_DARK);
  for (let i = 0; i < 5; i++) rect(ctx, wx + 3 + i * 8, HORIZON - 12, 4, 8, mix(BRICK, HAZE_DARK, 0.5));
  rect(ctx, wx + 7, HORIZON - 32, 3, 17, BRICK_DARK);
  rect(ctx, wx + 28, HORIZON - 28, 3, 13, BRICK_DARK);
  rect(ctx, wx + 7, HORIZON - 33, 3, 1, '#d8d2c4');
  rect(ctx, wx + 28, HORIZON - 29, 3, 1, '#d8d2c4');

  // The railway that runs the length of the eastern bank, up on its embankment of piers.
  rect(ctx, x0, HORIZON - 8, BLOCK, 2, HAZE_DARK);
  rect(ctx, x0, HORIZON - 6, BLOCK, 2, mix(HAZE_DARK, HAZE, 0.35));
  for (let i = 0; i < BLOCK / 15; i++) rect(ctx, x0 + i * 15, HORIZON - 4, 4, 7, HAZE_DARK);

  // And the trees right at the water: the Vistula landscape park on the far side.
  for (let i = 0; i < 34; i++) bump(ctx, x0 + 8 + i * 26, HORIZON + 3, 18, 4 + (i % 4) * 2, GREEN_DARK);
  for (let i = 0; i < 11; i++) bump(ctx, x0 + 20 + i * 74, HORIZON + 3, 24, 8 + (i % 3) * 2, GREEN);
};

// Most Poniatowskiego, where the river is crossed to the east. It comes into view for the last third of the
// ride, which is when a rider looking upstream would actually see it.
const poniatowski = (ctx: CanvasRenderingContext2D, x0: number) => {
  const deck = HORIZON - 4;
  rect(ctx, x0, deck, 150, 3, mix(STONE, HAZE, 0.3));
  rect(ctx, x0, deck + 3, 150, 1, HAZE_DARK);
  for (const pylon of [16, 75, 134]) {
    rect(ctx, x0 + pylon, deck - 20, 5, 20, mix(STONE, HAZE, 0.25));
    rect(ctx, x0 + pylon - 2, deck - 24, 9, 4, mix(STONE, HAZE, 0.15));
    rect(ctx, x0 + pylon + 1, deck - 28, 3, 4, HAZE_DARK);
  }
  for (let i = 0; i < 15; i++) rect(ctx, x0 + 3 + i * 10, deck, 4, 3, mix(STONE, HAZE, 0.5));
};

export const drawSkyline = (ctx: CanvasRenderingContext2D, scroll: number) => {
  repeat(ctx, scroll * 0.16, BLOCK, eastBank);
  repeat(ctx, scroll * 0.16 - 140, BLOCK, (c, x) => poniatowski(c, x + 380));
  rect(ctx, 0, HORIZON, W, WATER_TOP - HORIZON, GREEN_DARK);
  rect(ctx, 0, WATER_TOP - 1, W, 1, GREEN);
};

// --------------------------------------------------------------------------------------------- the river

const glitter = (() => {
  const roll = seeded(99);
  return Array.from({ length: 70 }, () => ({
    row: WATER_TOP + 1 + Math.floor(roll() * (WATER_BOTTOM - WATER_TOP - 2)),
    x: roll() * 320,
    len: 1 + Math.floor(roll() * 4),
    drift: 4 + roll() * 10,
  }));
})();

export const drawWater = (ctx: CanvasRenderingContext2D, time: number, scroll: number) => {
  const height = WATER_BOTTOM - WATER_TOP;
  for (let y = WATER_TOP; y < WATER_BOTTOM; y++) {
    rect(ctx, 0, y, W, 1, mix('#3d7ba6', '#255f8c', (y - WATER_TOP) / height));
  }
  for (const spot of glitter) {
    const x = ((spot.x - scroll * 0.3 - time * spot.drift) % 320 + 320) % 320 - 32;
    rect(ctx, x, spot.row, spot.len, 1, mix('#8fd0e8', '#255f8c', (spot.row - WATER_TOP) / height));
  }
  // A passenger boat, going nowhere in particular.
  const boat = W - (((scroll * 0.35 + time * 5) % (W + 90)) - 45);
  const bob = Math.round(Math.sin(time * 1.7));
  rect(ctx, boat, WATER_TOP + 11 + bob, 16, 3, WHITE);
  rect(ctx, boat + 2, WATER_TOP + 8 + bob, 11, 3, '#dfe7ea');
  rect(ctx, boat + 5, WATER_TOP + 6 + bob, 2, 2, '#3f6f8f');
  rect(ctx, boat - 2, WATER_TOP + 13 + bob, 3, 1, '#bfe3f2');
};

// --------------------------------------------------------------------------------------------- our own bank

const treeLine = (ctx: CanvasRenderingContext2D, x0: number) => {
  for (let i = 0; i < 7; i++) {
    const x = x0 + i * 30;
    bump(ctx, x + 8, LAWN_TOP + 2, 17, 11, GREEN_DARK);
    bump(ctx, x + 8, LAWN_TOP + 1, 12, 8, GREEN);
    rect(ctx, x + 7, LAWN_TOP - 2, 2, 4, '#4a3a2a');
  }
  for (let i = 0; i < 4; i++) {
    const x = x0 + 14 + i * 60;
    rect(ctx, x, RAIL_TOP - 4, 1, LAWN_TOP - RAIL_TOP + 4, '#3b4046');
    rect(ctx, x - 1, RAIL_TOP - 6, 3, 2, '#3b4046');
    rect(ctx, x - 1, RAIL_TOP - 8, 3, 2, '#f6e6a8');
  }
};

export const drawBank = (ctx: CanvasRenderingContext2D, scroll: number) => {
  rect(ctx, 0, LAWN_TOP, W, PATH_TOP - LAWN_TOP, GRASS);
  rect(ctx, 0, LAWN_TOP, W, 1, mix(GRASS, '#ffffff', 0.2));
  repeat(ctx, scroll * 0.6, 210, treeLine);

  // The railing between the promenade and the water.
  repeat(ctx, scroll * 0.8, 7, (_c, x) => rect(ctx, x, RAIL_TOP, 1, LAWN_TOP - RAIL_TOP, '#454b52'));
  rect(ctx, 0, RAIL_TOP, W, 1, '#5a626b');
  rect(ctx, 0, RAIL_TOP + 2, W, 1, '#4c545c');
};

export const drawPath = (ctx: CanvasRenderingContext2D, scroll: number) => {
  rect(ctx, 0, PATH_TOP, W, H - PATH_TOP, TARMAC);
  rect(ctx, 0, PATH_TOP, W, 1, '#82868d');
  rect(ctx, 0, PATH_TOP + 1, W, 1, TARMAC_DARK);

  // Paving: short dashes of two tones, staggered, scrolling past. Nothing that runs the whole width, so
  // nothing that could be read as a lane.
  const roll = seeded(1717);
  const speck = Array.from({ length: 110 }, () => ({
    x: roll() * 480,
    y: PATH_TOP + 3 + roll() * (H - PATH_TOP - 8),
    wide: roll() < 0.3 ? 2 : 1,
    tall: roll() < 0.4 ? 2 : 1,
  }));
  for (const dot of speck) {
    const x = ((dot.x - scroll) % 480 + 480) % 480 - 240;
    if (x < -2 || x > W) continue;
    rect(ctx, x, dot.y, dot.wide, dot.tall, dot.wide === 2 ? TARMAC_DARK : '#787c83');
  }
  // The kerb at the near edge of the promenade, where the grass starts again.
  rect(ctx, 0, H - 5, W, 1, '#82868d');
  rect(ctx, 0, H - 4, W, 4, TARMAC_DARK);
};

// --------------------------------------------------------------------------------------------- in front of the camera

// A fringe of grass at the very bottom edge, in front of the near lane and never tall enough to reach it.
export const drawReeds = (ctx: CanvasRenderingContext2D, scroll: number, time: number) => {
  const roll = seeded(31);
  const tufts = Array.from({ length: 30 }, () => ({ x: roll() * 360, tall: 2 + roll() * 4 }));
  repeat(ctx, scroll * 1.5, 360, (c, base) => {
    for (const tuft of tufts) {
      const sway = Math.round(Math.sin(time * 2 + tuft.x));
      for (let i = 0; i < 2; i++) {
        const x = base + tuft.x + i * 2;
        rect(ctx, x + sway, H - 1 - tuft.tall, 1, tuft.tall, i === 1 ? GREEN : GREEN_DARK);
      }
    }
  });
  rect(ctx, 0, H - 1, W, 1, GREEN_DARK);
};