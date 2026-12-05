// Everything behind and around the road: the summer sky, the right (eastern) bank of Warsaw across the water,
// the river itself, Kopernik and the railing of the left bank we are riding on, and the reeds in front.
//
// Each layer slides at its own speed, which is what makes a flat picture look like it has depth.

import { H, W, bump, mix, rect, seeded } from './pixels';

export const HORIZON = 86; // where the far bank stops and the sky begins
export const WATER_TOP = 88;
export const WATER_BOTTOM = 112;
export const RAIL_TOP = 112;
export const LAWN_TOP = 118;
export const PATH_TOP = 126;
// Where the wheels touch down, one for each of the three implied lanes. Nothing about them is drawn: the
// position of a thing on this strip is the whole of the message.
export const LANES = [139, 155, 171];

const SKY_TOP = '#2b74bf';
const SKY_LOW = '#a9d8ee';
const SUN = '#fff4c9';
const CLOUD = '#eaf7ff';
const CLOUD_SHADE = '#c6e2f2';

const HAZE = '#93b6c8'; // buildings that are a river away, washed out by the heat
const HAZE_DARK = '#7ba1b6';
const STONE = '#cdb79b';
const STONE_DARK = '#ab9578';
const ROOF = '#a8503c';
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

export const drawSky = (ctx: CanvasRenderingContext2D, time: number, scroll: number) => {
  for (let y = 0; y < HORIZON; y++) rect(ctx, 0, y, W, 1, mix(SKY_TOP, SKY_LOW, (y / HORIZON) ** 1.4));

  const sunX = 262;
  const sunY = 22;
  for (let r = 16; r > 0; r--) {
    ctx.fillStyle = mix(SUN, SKY_LOW, r / 20);
    ctx.beginPath();
    ctx.arc(sunX, sunY, r, 0, Math.PI * 2);
    ctx.fill();
  }
  rect(ctx, sunX - 7, sunY - 7, 14, 14, SUN);

  repeat(ctx, scroll * 0.04 - time * 1.5, 210, (c, x) => {
    cloud(ctx, x + 30, 18);
    cloud(ctx, x + 130, 34);
  });
};

const cloud = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
  bump(ctx, x + 8, y + 6, 18, 6, CLOUD);
  bump(ctx, x + 20, y + 6, 14, 8, CLOUD);
  bump(ctx, x - 2, y + 6, 12, 4, CLOUD);
  rect(ctx, x - 6, y + 5, 34, 2, CLOUD_SHADE);
};

// --------------------------------------------------------------------------------------------- the right bank

const BLOCK = 560; // one pass of the skyline

const windows = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, ink: string) => {
  const roll = seeded(x * 31 + y * 7 + w);
  for (let row = y; row < y + h - 1; row += 4) {
    for (let col = x + 1; col < x + w - 1; col += 3) {
      if (roll() < 0.55) rect(ctx, col, row, 1, 2, ink);
    }
  }
};

const gable = (ctx: CanvasRenderingContext2D, x: number, w: number, top: number, ink: string) => {
  for (let i = 0; i < (w >> 1); i++) rect(ctx, x + i, top - i, w - 2 * i, 1, ink);
};

const tower = (ctx: CanvasRenderingContext2D, x: number, w: number, h: number, body: string) => {
  rect(ctx, x, HORIZON - h, w, h, body);
  rect(ctx, x + w - 1, HORIZON - h, 1, h, HAZE_DARK);
  windows(ctx, x, HORIZON - h, w, h, mix(body, HAZE, 0.5));
};

const skyline = (ctx: CanvasRenderingContext2D, x0: number) => {
  // The Royal Castle and Sigismund's Column, with the island cathedral behind them.
  rect(ctx, x0 + 60, HORIZON - 15, 40, 15, STONE);
  rect(ctx, x0 + 60, HORIZON - 17, 40, 2, STONE_DARK);
  windows(ctx, x0 + 60, HORIZON - 15, 40, 15, HAZE_DARK);
  rect(ctx, x0 + 92, HORIZON - 24, 7, 9, STONE);
  gable(ctx, x0 + 91, 9, HORIZON - 24, ROOF);

  rect(ctx, x0 + 116, HORIZON - 26, 13, 10, HAZE); // the dome of St. John's
  for (let i = 0; i < 5; i++) rect(ctx, x0 + 117 + i, HORIZON - 30 + i, 11 - 2 * i, 1, HAZE);
  rect(ctx, x0 + 122, HORIZON - 32, 1, 3, HAZE_DARK);
  rect(ctx, x0 + 108, HORIZON - 30, 2, 30, STONE); // the column itself
  rect(ctx, x0 + 107, HORIZON - 32, 4, 2, STONE_DARK);

  // Old Town: a row of tall, narrow, badly-behaved houses.
  const roll = seeded(4242);
  for (let i = 0; i < 9; i++) {
    const x = x0 + 140 + i * 13;
    const h = 20 + Math.floor(roll() * 16);
    const w = 9 + Math.floor(roll() * 4);
    const body = [STONE, '#c3a684', '#d8c6a8', '#b99a86'][i % 4] ?? STONE;
    rect(ctx, x, HORIZON - h, w, h, body);
    gable(ctx, x, w, HORIZON - h, ROOF);
    windows(ctx, x, HORIZON - h + 3, w, h - 3, HAZE_DARK);
  }

  // The Palace of Culture and Science.
  const px = x0 + 280;
  rect(ctx, px, HORIZON - 34, 26, 34, HAZE);
  rect(ctx, px + 3, HORIZON - 44, 20, 10, HAZE);
  rect(ctx, px + 6, HORIZON - 52, 14, 8, HAZE);
  rect(ctx, px + 9, HORIZON - 58, 8, 6, HAZE);
  rect(ctx, px + 12, HORIZON - 64, 2, 6, HAZE_DARK);
  rect(ctx, px + 12, HORIZON - 70, 1, 6, HAZE_DARK);
  windows(ctx, px, HORIZON - 34, 26, 34, HAZE_DARK);

  // And then just more city, so the far bank does not look empty between the landmarks.
  for (let i = 0; i < 6; i++) {
    const x = x0 + 330 + i * 22;
    tower(ctx, x, 14 + (i % 3) * 4, 16 + ((i * 13) % 22), i % 2 === 0 ? HAZE : STONE);
  }
  for (let i = 0; i < 10; i++) bump(ctx, x0 + 20 + i * 55, HORIZON + 2, 26, 7, HAZE_DARK);
};

export const drawSkyline = (ctx: CanvasRenderingContext2D, scroll: number) => {
  repeat(ctx, scroll * 0.16, BLOCK, skyline);
  rect(ctx, 0, HORIZON, W, WATER_TOP - HORIZON, GREEN_DARK);
  rect(ctx, 0, WATER_TOP - 1, W, 1, GREEN);
};

// --------------------------------------------------------------------------------------------- the river

const glitter = (() => {
  const roll = seeded(99);
  return Array.from({ length: 90 }, () => ({
    row: WATER_TOP + 1 + Math.floor(roll() * (WATER_BOTTOM - WATER_TOP - 2)),
    x: roll() * 400,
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
    const x = ((spot.x - scroll * 0.3 - time * spot.drift) % 400 + 400) % 400 - 40;
    rect(ctx, x, spot.row, spot.len, 1, mix('#8fd0e8', '#255f8c', (spot.row - WATER_TOP) / height));
  }
  // A passenger boat, going nowhere in particular.
  const boat = W - (((scroll * 0.35 + time * 5) % (W + 120)) - 60);
  const bob = Math.round(Math.sin(time * 1.7));
  rect(ctx, boat, WATER_TOP + 12 + bob, 20, 4, WHITE);
  rect(ctx, boat + 2, WATER_TOP + 9 + bob, 14, 3, '#dfe7ea');
  rect(ctx, boat + 6, WATER_TOP + 6 + bob, 2, 3, '#3f6f8f');
  rect(ctx, boat - 3, WATER_TOP + 15 + bob, 3, 1, '#bfe3f2');
};

// --------------------------------------------------------------------------------------------- our own bank

// Centrum Nauki Kopernik, where this stretch begins. It is on the bank we are riding, so it is drawn over the
// river and slides past quicker than anything across the water.
const kopernik = (ctx: CanvasRenderingContext2D, x0: number) => {
  const base = RAIL_TOP + 4;
  rect(ctx, x0 - 6, base - 3, 80, 3, '#8d9299'); // the plaza in front of it
  for (const drum of [0, 46]) {
    const x = x0 + drum;
    rect(ctx, x - 1, base - 36, 22, 4, WHITE);
    rect(ctx, x + 2, base - 39, 16, 3, WHITE);
    rect(ctx, x, base - 32, 20, 32, WHITE);
    rect(ctx, x + 17, base - 36, 3, 36, HAZE); // the shaded side, and the drum's own shadow
    for (let y = base - 30; y < base - 4; y += 4) rect(ctx, x + 1, y, 16, 2, GLASS);
  }
  rect(ctx, x0 + 20, base - 18, 26, 18, WHITE); // the low hall between them
  rect(ctx, x0 + 20, base - 20, 26, 2, HAZE);
  for (let x = x0 + 22; x < x0 + 44; x += 4) rect(ctx, x, base - 15, 2, 12, GLASS);
  rect(ctx, x0 + 30, base - 8, 7, 5, '#5f6a72'); // the door
};

export const drawKopernik = (ctx: CanvasRenderingContext2D, scroll: number) => {
  repeat(ctx, scroll * 0.9, 900, kopernik);
};

// --------------------------------------------------------------------------------------------- the left bank

const treeLine = (ctx: CanvasRenderingContext2D, x0: number) => {
  for (let i = 0; i < 7; i++) {
    const x = x0 + i * 34;
    bump(ctx, x + 9, LAWN_TOP + 2, 20, 13, GREEN_DARK);
    bump(ctx, x + 9, LAWN_TOP + 1, 14, 10, GREEN);
    rect(ctx, x + 8, LAWN_TOP - 2, 2, 4, '#4a3a2a');
  }
  for (let i = 0; i < 4; i++) {
    const x = x0 + 16 + i * 68;
    rect(ctx, x, RAIL_TOP - 4, 1, LAWN_TOP - RAIL_TOP + 4, '#3b4046');
    rect(ctx, x - 1, RAIL_TOP - 6, 3, 2, '#3b4046');
    rect(ctx, x - 1, RAIL_TOP - 8, 3, 2, '#f6e6a8');
  }
};

export const drawBank = (ctx: CanvasRenderingContext2D, scroll: number) => {
  rect(ctx, 0, LAWN_TOP, W, PATH_TOP - LAWN_TOP, GRASS);
  repeat(ctx, scroll * 0.6, 238, treeLine);

  // The railing between the promenade and the water.
  repeat(ctx, scroll * 0.8, 8, (_c, x) => rect(ctx, x, RAIL_TOP, 1, LAWN_TOP - RAIL_TOP, '#454b52'));
  rect(ctx, 0, RAIL_TOP, W, 1, '#5a626b');
  rect(ctx, 0, RAIL_TOP + 3, W, 1, '#4c545c');
};

export const drawPath = (ctx: CanvasRenderingContext2D, scroll: number) => {
  rect(ctx, 0, PATH_TOP, W, H - PATH_TOP, TARMAC);
  rect(ctx, 0, PATH_TOP, W, 1, '#82868d');
  rect(ctx, 0, PATH_TOP + 1, W, 1, TARMAC_DARK);

  const roll = seeded(1717);
  const speck = Array.from({ length: 120 }, () => ({
    x: roll() * 640,
    y: PATH_TOP + 3 + roll() * (H - PATH_TOP - 5),
    wide: roll() < 0.25 ? 2 : 1,
  }));
  for (const dot of speck) {
    const x = ((dot.x - scroll) % 640 + 640) % 640 - 320;
    if (x < -2 || x > W) continue;
    rect(ctx, x, dot.y, dot.wide, 1, dot.wide === 2 ? TARMAC_DARK : '#787c83');
  }

  // Faint dashes down the middle of each gap, so there is something to move past when a lane is chosen.
  for (const y of [147, 163]) {
    for (let i = 0; i < 21; i++) {
      const x = (((i * 16 - scroll) % 320) + 320) % 320 - 16;
      rect(ctx, x, y, 9, 1, TARMAC_DARK);
    }
  }
};

// --------------------------------------------------------------------------------------------- in front of the camera

export const drawReeds = (ctx: CanvasRenderingContext2D, scroll: number, time: number) => {
  const roll = seeded(31);
  const tufts = Array.from({ length: 26 }, () => ({ x: roll() * 460, tall: 6 + roll() * 8 }));
  repeat(ctx, scroll * 1.5, 460, (c, base) => {
    for (const tuft of tufts) {
      const sway = Math.round(Math.sin(time * 2 + tuft.x));
      for (let i = 0; i < 3; i++) {
        const x = base + tuft.x + i * 3;
        rect(ctx, x + sway, H - tuft.tall, 1, tuft.tall, i === 1 ? GREEN : GREEN_DARK);
      }
    }
  });
  rect(ctx, 0, H - 3, W, 3, GREEN_DARK);
};