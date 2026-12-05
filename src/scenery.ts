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

  // The sun, low over the far bank, and off to one side of the corner where the numbers are.
  disc(ctx, 152, 29, 11, mix(SUN, SKY_LOW, 0.8));
  disc(ctx, 152, 29, 8, mix(SUN, SKY_LOW, 0.45));
  disc(ctx, 152, 29, 6, SUN);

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

// The strip of grass between the promenade and everything behind it.
//
// It used to be five identical trees on a fixed grid, evenly spaced and all standing on one baseline, which is
// why it read as a pattern printed on a wall instead of as planting. The fix is depth: every tree is laid down
// once, at its own spot, and where it stands in the strip decides how big it is and how hazed it is, so the
// ones at the back are small and pale and sit high up the strip while the near ones crowd the path and overlap
// them. Drawn back to front, which is all that is needed for the overlap to read.

const BANK = 340; // one pass of the planting

const planting = ((): { world: number; depth: number; tall: boolean }[] => {
  const roll = seeded(4242);
  const out = Array.from({ length: 11 }, () => ({ world: roll() * BANK, depth: roll(), tall: roll() < 0.35 }));
  return out.sort((a, b) => a.depth - b.depth);
})();

const tree = (ctx: CanvasRenderingContext2D, x: number, t: number, tall: boolean) => {
  const base = PATH_TOP - 1 - Math.round((1 - t) * 6); // the further back, the higher up the strip
  const size = 0.55 + t * 0.75;
  const height = Math.round((10 + (tall ? 6 : 0)) * size);
  const width = Math.round((16 + (tall ? 2 : 0)) * size);
  const air = mix(GREEN_DARK, HAZE, (1 - t) * 0.45); // and the paler the further back
  rect(ctx, x, base - Math.round(4 * size), 1, Math.round(4 * size), mix('#4a3a2a', HAZE, (1 - t) * 0.4)); // trunk
  bump(ctx, x, base - Math.round(3 * size), width, height, air);
  bump(ctx, x - 1, base - Math.round(3 * size), Math.round(width * 0.65), Math.round(height * 0.7), mix(GREEN, HAZE, (1 - t) * 0.35));
};

export const drawBank = (ctx: CanvasRenderingContext2D, scroll: number) => {
  rect(ctx, 0, VIEW_GROUND + 4, W, PATH_TOP - VIEW_GROUND - 4, GRASS);
  rect(ctx, 0, VIEW_GROUND + 4, W, 1, mix(GRASS, '#ffffff', 0.22));
  for (const plant of planting) {
    const at = ((((plant.world - scroll * 0.6) % BANK) + BANK) % BANK) - 60;
    if (at < -24 || at > W + 24) continue;
    tree(ctx, at, plant.depth, plant.tall);
  }

  // Lamps and benches stand on the line beside the path, all of them at one depth, because that is where they
  // are: a row of street furniture with the grass behind it. They are on their own slower repeat so they do not
  // march in step with the trees.
  repeat(ctx, scroll * 0.66, 96, (c, x) => {
    const post = x + 40;
    rect(c, post, PATH_TOP - 20, 1, 20, '#3b4046');
    rect(c, post - 2, PATH_TOP - 22, 5, 2, '#3b4046');
    rect(c, post - 2, PATH_TOP - 24, 5, 2, '#f6e6a8');
  });
  repeat(ctx, scroll * 0.66, 173, (c, x) => {
    const seat = x + 118;
    rect(c, seat, PATH_TOP - 6, 12, 2, '#7a5a3c');
    rect(c, seat, PATH_TOP - 10, 12, 3, '#8a6844');
    rect(c, seat + 1, PATH_TOP - 4, 1, 4, '#4a3a2a');
    rect(c, seat + 10, PATH_TOP - 4, 1, 4, '#4a3a2a');
  });

  // A low hedge along the far kerb, uneven, so the grass meets the stone with something soft instead of a rule.
  const hedge = seeded(909);
  for (let x = -(((scroll * 0.62) % 9) + 9); x < W + 9; x += 9) {
    const r = hedge();
    bump(ctx, x, PATH_TOP - 1, 10, 2 + Math.round(r * 3), mix(GREEN_DARK, HAZE, 0.15));
  }
};

// ---------------------------------------------------------------------------------------------------- the path

// The promenade is a ground plane, not a band of colour, and the one thing that says so is perspective: every
// joint that runs out towards the river converges on a single point, high above the top of the picture, because
// the camera is up above the path and looking across it. The fan of joints is the whole of it.
const VP_X = W / 2;
const VP_Y = 0;

// How much bigger a thing is the nearer the lane it stands in. The same vanishing point as the paving.
export const depth = (y: number) => (y - VP_Y) / ((LANES[1] ?? 103) - VP_Y);

// Where a point that crosses the top of the path at `top` appears on the row `y`. This is the fan the paving is
// drawn through, and it is the only way to stand on the path: a thing pushed through the same fan travels with
// the slabs, where one drawn at its own x slides over the paving as the world goes by.
export const fan = (top: number, y: number) => VP_X + ((top - VP_X) * (y - VP_Y)) / (PATH_TOP + 2 - VP_Y);

// The fan backwards: where on the top of the path something has to be, to be drawn on the screen at x on the
// row y. Used to say when a thing on the path has reached the rider.
export const unfan = (x: number, y: number) => VP_X + ((x - VP_X) * (PATH_TOP + 2 - VP_Y)) / (y - VP_Y);

// One paving joint, from the top of the path down to the water, leaning away from the centre as it comes near.
const joint = (ctx: CanvasRenderingContext2D, xAtTop: number, top: number, bottom: number, ink: string) => {
  for (let y = top; y < bottom; y++) rect(ctx, Math.round(fan(xAtTop, y)), y, 1, 1, ink);
};

export const drawPath = (ctx: CanvasRenderingContext2D, scroll: number) => {
  const tall = DAMP_TOP - PATH_TOP;

  // The stone, hazier and paler where it is further from the camera and richer where it is near: the same
  // atmospheric trick the sky and the far city use, on the ground under the wheels.
  for (let y = 0; y < tall; y++) {
    const t = y / tall;
    const ink =
      t < 0.55 ? mix(mix(STONE, HAZE, 0.5), STONE, t / 0.55) : mix(STONE, STONE_DARK, ((t - 0.55) / 0.45) * 0.4);
    rect(ctx, 0, PATH_TOP + y, W, 1, ink);
  }
  rect(ctx, 0, PATH_TOP, W, 1, mix(STONE_LIGHT, HAZE, 0.5));
  rect(ctx, 0, PATH_TOP + 1, W, 1, STONE_DARK);

  // Slabs of paving, laid end to end along the promenade. The joints that cross the path fan out from the
  // vanishing point; the ends of the slabs run from one joint to the next, so each course is a line of dashes
  // that follows the fan, staggered from column to column, and never one line the whole width, which is the
  // one thing that could be mistaken for a lane.
  const slab = 20;
  const span = PATH_TOP + 2 - VP_Y;
  const start = -(((scroll % slab) + slab) % slab) - slab * 3;
  for (let x = start; x < W + slab * 3; x += slab) {
    joint(ctx, x, PATH_TOP + 2, DAMP_TOP, STONE_DARK);
    const which = Math.round((x + scroll) / slab);
    for (let row = 0; row < 4; row++) {
      if ((which + row) % 3 !== 0) continue;
      const y = PATH_TOP + 6 + row * 8;
      const reach = (slab * (y - VP_Y)) / span; // how far apart two joints are at this depth
      const at = Math.round(fan(x, y));
      rect(ctx, at, y, Math.round(reach), 1, STONE_DARK);
      rect(ctx, at, y + 1, Math.round(reach), 1, STONE_LIGHT);
    }
  }

  // Grit and stains, so the stone is not a flat wash. Each one is laid down in the world and then pushed through
  // the same fan as the joints, so it slides along with the slabs and stretches as it comes near: texture that
  // belongs to the ground, rather than specks floating over it.
  const roll = seeded(1717);
  const speck = Array.from({ length: 120 }, () => {
    const row = Math.floor(roll() * 5); // which course of slabs it lies in
    return {
      world: roll() * 480,
      y: PATH_TOP + 6 + row * 7,
      long: roll() < 0.4,
      dark: roll() < 0.55,
    };
  });
  for (const dot of speck) {
    const topSpan = PATH_TOP + 2 - VP_Y;
    const topX = ((((dot.world - scroll) % 480) + 480) % 480) - 240; // where it crosses the top of the path
    const x = Math.round(fan(topX, dot.y));
    if (x < -8 || x > W + 8) continue;
    const reach = (slab * (dot.y - VP_Y)) / topSpan; // how far apart two joints are at this depth
    const wide = Math.max(1, Math.round((dot.long ? 5 : 2) * (reach / slab)));
    rect(ctx, x, dot.y, wide, 1, dot.dark ? STONE_DARK : STONE_LIGHT);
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
  // A passenger boat, going nowhere in particular: a hull with a bow and a stern, a cabin with windows, a
  // funnel, and a wake trailing off behind it.
  const boat = W - (((scroll * 0.35 + time * 5) % (W + 90)) - 45);
  const bob = Math.round(Math.sin(time * 1.7));
  const by = WATER_TOP + 6 + bob;
  rect(ctx, boat, by, 16, 2, '#eef2f0'); // the hull
  rect(ctx, boat + 1, by + 2, 14, 1, '#c3ced4'); // the line where the hull meets the water
  rect(ctx, boat - 1, by, 1, 1, '#eef2f0'); // the stern
  rect(ctx, boat + 16, by, 1, 1, '#eef2f0'); // and the bow
  rect(ctx, boat + 3, by - 3, 9, 3, '#dfe7ea'); // the cabin
  rect(ctx, boat + 5, by - 2, 5, 1, '#3f6f8f'); // its windows
  rect(ctx, boat + 12, by - 5, 2, 3, '#b0483a'); // a funnel
  rect(ctx, boat - 5, by + 2, 5, 1, '#9ad8ee'); // a wake
};

// ---------------------------------------------------------------------------------------------------- in front of the camera

// Reeds at the very bottom of the picture, in the water, nearest of everything. They come in clumps: one blade
// on its own is a speck of noise, five together are a reed bed, and the bed is what frames the bottom of the
// shot without covering the river.
export const drawReeds = (ctx: CanvasRenderingContext2D, scroll: number, time: number) => {
  const roll = seeded(31);
  const beds = Array.from({ length: 9 }, () => ({
    x: roll() * 400,
    blades: 5 + Math.floor(roll() * 5),
    tall: 6 + roll() * 7,
    phase: roll() * 6,
  }));
  repeat(ctx, scroll * 1.5, 400, (c, base) => {
    for (const bed of beds) {
      const sway = Math.round(Math.sin(time * 2 + bed.phase));
      for (let i = 0; i < bed.blades; i++) {
        const lean = i - bed.blades / 2;
        const tall = bed.tall - Math.abs(lean) * 0.9; // the middle blades are the tallest, so the clump is a fan
        const x = base + bed.x + i * 2;
        rect(c, x + sway + Math.round(lean * 0.4), H - tall, 1, tall, i % 2 === 0 ? GREEN : GREEN_DARK);
      }
    }
  });
};
