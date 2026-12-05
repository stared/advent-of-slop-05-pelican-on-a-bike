// Where we are, and which way we are looking. This is the western (left) bank of the Vistula, riding north
// under Centrum Nauki Kopernik. The camera sits a little out over the water and looks west, so the bands are,
// nearest first: a bit of the river, then the promenade we ride, then the near bank with Kopernik on it, and
// behind that the city. See research/NOTES.md for where each thing stands.
//
// Each layer slides at its own speed, which is what makes a flat picture look like it has depth.

import { H, W, bump, mix, rect, seeded } from './pixels';

export const FAR_GROUND = 46; // the line the far city stands on
export const SKY_BOTTOM = 40; // where the sky stops and the distance begins
export const VIEW_GROUND = 70; // the line the near bank stands on
export const PATH_TOP = 84; // where the promenade starts; the rider is on it
export const DAMP_TOP = 117; // the strip of stone at the water's edge, always a little darker
export const WATER_TOP = 120; // and here the river begins, closest to the camera of all
// Where the wheels touch down, one for each of the three implied lanes. Nothing about them is drawn: the
// position of a thing on this strip is the whole of the message.
export const LANES = [92, 103, 114];

const SKY_TOP = '#2c6ea8';
const SKY_MID = '#79b3d6';
const SKY_LOW = '#f4d8a6'; // the sun is going down in the west, which is the way we are looking
const SUN = '#fff3c4';
const CLOUD = '#fbeed6';
const CLOUD_SHADE = '#e2c9a6';

const HAZE = '#a9bcc8';
const HAZE_DARK = '#8ba3b2';
const GREEN = '#4f9247';
const GREEN_DARK = '#356b3c';
const GRASS = '#5da551';
const STONE = '#a9a294';
const STONE_LIGHT = '#bcb5a6';
const STONE_DARK = '#8b8476';
const WET = '#7d7768';

const WATER_TOP_INK = '#4a8ab5';
const WATER_LOW = '#255f8c';

// A layer of things that repeats every `wide` pixels. Drawing it twice is enough to fill the screen.
export const repeat = (
  ctx: CanvasRenderingContext2D,
  offset: number,
  wide: number,
  draw: (ctx: CanvasRenderingContext2D, x: number) => void,
) => {
  const shift = ((offset % wide) + wide) % wide;
  for (let x = -shift; x < W; x += wide) draw(ctx, x);
};

// A disc of pixels, row by row: arcs come out smooth, and smooth is not allowed here.
const disc = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, ink: string) => {
  for (let y = -r; y <= r; y++) {
    const half = Math.round(Math.sqrt(Math.max(0, r * r - y * y)));
    rect(ctx, cx - half, cy + y, half * 2 + 1, 1, ink);
  }
};

// ---------------------------------------------------------------------------------------------------- the sky

export const drawSky = (ctx: CanvasRenderingContext2D, time: number, scroll: number) => {
  for (let y = 0; y < SKY_BOTTOM; y++) {
    const t = y / SKY_BOTTOM;
    rect(ctx, 0, y, W, 1, t < 0.6 ? mix(SKY_TOP, SKY_MID, (t / 0.6) ** 1.2) : mix(SKY_MID, SKY_LOW, ((t - 0.6) / 0.4) ** 1.5));
  }

  // The sun, low over the old town, because that is the way west.
  disc(ctx, 40, 29, 11, mix(SUN, SKY_LOW, 0.8));
  disc(ctx, 40, 29, 8, mix(SUN, SKY_LOW, 0.45));
  disc(ctx, 40, 29, 6, SUN);

  repeat(ctx, scroll * 0.04 - time * 1.2, 190, (c, x) => {
    cloud(c, x + 96, 11);
    cloud(c, x + 152, 22);
  });
};

const cloud = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
  bump(ctx, x + 6, y + 4, 14, 5, CLOUD);
  bump(ctx, x + 15, y + 4, 11, 6, CLOUD);
  bump(ctx, x - 2, y + 4, 9, 3, CLOUD);
  rect(ctx, x - 5, y + 3, 26, 2, CLOUD_SHADE);
};

// ---------------------------------------------------------------------------------------------------- our bank

// The strip of grass between the promenade and everything behind it: trees, lamps, and the odd bench.
const treeLine = (ctx: CanvasRenderingContext2D, x0: number) => {
  for (let i = 0; i < 5; i++) {
    const x = x0 + 14 + i * 34;
    bump(ctx, x, PATH_TOP - 1, 18, 12 + (i % 3) * 2, GREEN_DARK);
    bump(ctx, x - 1, PATH_TOP - 2, 12, 9 + (i % 3) * 2, GREEN);
    rect(ctx, x - 1, PATH_TOP - 5, 2, 5, '#4a3a2a');
  }
  for (let i = 0; i < 3; i++) {
    const x = x0 + 30 + i * 62;
    rect(ctx, x, PATH_TOP - 20, 1, 20, '#3b4046'); // a lamp post
    rect(ctx, x - 2, PATH_TOP - 22, 5, 2, '#3b4046');
    rect(ctx, x - 2, PATH_TOP - 24, 5, 2, '#f6e6a8');
  }
  for (let i = 0; i < 2; i++) {
    const x = x0 + 54 + i * 96;
    rect(ctx, x, PATH_TOP - 6, 12, 2, '#7a5a3c'); // a bench, seen from behind
    rect(ctx, x, PATH_TOP - 10, 12, 3, '#8a6844');
    rect(ctx, x + 1, PATH_TOP - 4, 1, 4, '#4a3a2a');
    rect(ctx, x + 10, PATH_TOP - 4, 1, 4, '#4a3a2a');
  }
};

export const drawBank = (ctx: CanvasRenderingContext2D, scroll: number) => {
  rect(ctx, 0, VIEW_GROUND + 4, W, PATH_TOP - VIEW_GROUND - 4, GRASS);
  rect(ctx, 0, VIEW_GROUND + 4, W, 1, mix(GRASS, '#ffffff', 0.22));
  repeat(ctx, scroll * 0.6, 170, treeLine);
};

// ---------------------------------------------------------------------------------------------------- the path

export const drawPath = (ctx: CanvasRenderingContext2D, scroll: number) => {
  const tall = DAMP_TOP - PATH_TOP;
  rect(ctx, 0, PATH_TOP, W, tall, STONE);
  rect(ctx, 0, PATH_TOP, W, 1, STONE_LIGHT);
  rect(ctx, 0, PATH_TOP + 1, W, 1, STONE_DARK);

  // Slabs of paving, laid end to end along the promenade. The joints run up and down the picture, which is
  // the one direction a joint cannot be mistaken for a lane, and they are what makes the speed legible.
  const slab = 26;
  for (let x = -((scroll % slab) + slab) % slab; x < W; x += slab) {
    rect(ctx, x, PATH_TOP + 2, 1, tall - 2, STONE_DARK);
    rect(ctx, x + 1, PATH_TOP + 2, 1, tall - 2, STONE_LIGHT);
  }

  // Grit and stains, so the stone is not a flat wash. Nothing here runs the whole width.
  const roll = seeded(1717);
  const speck = Array.from({ length: 150 }, () => ({
    x: roll() * 480,
    y: PATH_TOP + 3 + roll() * (tall - 5),
    wide: roll() < 0.3 ? 2 : 1,
    tall: roll() < 0.35 ? 2 : 1,
    dark: roll() < 0.55,
  }));
  for (const dot of speck) {
    const x = ((dot.x - scroll) % 480 + 480) % 480 - 240;
    if (x < -2 || x > W) continue;
    rect(ctx, x, dot.y, dot.wide, dot.tall, dot.dark ? STONE_DARK : STONE_LIGHT);
  }

  // The edge of the promenade, damp and darker where the river reaches it.
  rect(ctx, 0, DAMP_TOP, W, WATER_TOP - DAMP_TOP, WET);
  rect(ctx, 0, DAMP_TOP, W, 1, STONE_LIGHT);
};

// ---------------------------------------------------------------------------------------------------- the river

const glitter = (() => {
  const roll = seeded(99);
  return Array.from({ length: 60 }, () => ({
    row: WATER_TOP + 1 + Math.floor(roll() * (H - WATER_TOP - 2)),
    x: roll() * 320,
    len: 1 + Math.floor(roll() * 4),
    drift: 4 + roll() * 10,
  }));
})();

export const drawWater = (ctx: CanvasRenderingContext2D, time: number, scroll: number) => {
  const height = H - WATER_TOP;
  for (let y = WATER_TOP; y < H; y++) {
    rect(ctx, 0, y, W, 1, mix(WATER_TOP_INK, WATER_LOW, (y - WATER_TOP) / height));
  }
  rect(ctx, 0, WATER_TOP, W, 1, mix(WATER_TOP_INK, '#ffffff', 0.4));
  for (const spot of glitter) {
    const x = ((spot.x - scroll * 0.3 - time * spot.drift) % 320 + 320) % 320 - 32;
    rect(ctx, x, spot.row, spot.len, 1, mix('#9ad8ee', WATER_LOW, (spot.row - WATER_TOP) / height));
  }
  // A passenger boat, going nowhere in particular.
  const boat = W - (((scroll * 0.35 + time * 5) % (W + 90)) - 45);
  const bob = Math.round(Math.sin(time * 1.7));
  rect(ctx, boat, WATER_TOP + 5 + bob, 16, 3, '#eef2f0');
  rect(ctx, boat + 2, WATER_TOP + 2 + bob, 11, 3, '#dfe7ea');
  rect(ctx, boat + 5, WATER_TOP + 1 + bob, 2, 2, '#3f6f8f');
};

// ---------------------------------------------------------------------------------------------------- in front of the camera

// Reeds at the very bottom of the picture, in the water, nearest of everything.
export const drawReeds = (ctx: CanvasRenderingContext2D, scroll: number, time: number) => {
  const roll = seeded(31);
  const tufts = Array.from({ length: 22 }, () => ({ x: roll() * 400, tall: 4 + roll() * 7 }));
  repeat(ctx, scroll * 1.5, 400, (c, base) => {
    for (const tuft of tufts) {
      const sway = Math.round(Math.sin(time * 2 + tuft.x));
      for (let i = 0; i < 2; i++) {
        const x = base + tuft.x + i * 2;
        rect(c, x + sway, H - tuft.tall, 1, tuft.tall, i === 1 ? GREEN : GREEN_DARK);
      }
    }
  });
};
