// The bird and its bicycle.
//
// Two drawings that meet: the bicycle, which is lines, and the bird, which is a picture. The bird is not
// grown here out of brushes and discs any more — every version that did came out as a bag of worms, because
// a brush at this size is a blob. The bird lives in src/bird.ts as one character per pixel, and is given a
// single dark edge around the whole of it here, because outlining each part on its own is what piled the
// edges up into black.
//
// Three things carry the reading at 240 by 135: the long orange bill, the pouch hanging under it, and the
// black tail. Everything else is there to make those three believable.

import { BIRD, BIRD_INK, BIRD_W } from './bird';
import { rect } from './pixels';

const OUTLINE = '#2b2731';
const FEATHER = '#f8fbfc';
const LEG = '#9c8375'; // a pelican's legs are the same fleshy family as its pouch, but kept dark so they
const LEG_FAR = '#5d4b41'; // stay a limb and not a slab over the frame
const LEG_FAR_DARK = '#463831';
const KNEE = '#6f5c50'; // the knee joint, a shade off the leg so the bend reads
const FOOT = '#8a6a52';
const FRAME = '#b0392b'; // red, but kept a shade down so the frame sits behind the bird and not in front of it
const TYRE = '#2c2f36';
const SPOKE = '#9aa2aa';
const METAL = '#767d86';

// -------------------------------------------------------------------------------------------------- the bird

// The bird's own grid: the wheels rest on the line y = 40 and the crank is at (18, 32), so the rider is 40
// rows tall and the bill reaches a little past the handlebars.
const BH = 42;
const CRANK = { x: 18, y: 31 };
const REAR = { x: 6, y: 33 };
const FRONT = { x: 30, y: 33 };
const SEAT = { x: 12, y: 21 };
const BAR = { x: 26, y: 21 };
const WHEEL_R = 7;

const at = (x: number, y: number) => BIRD[y]?.[x] ?? '.';
const solid = (x: number, y: number) => x >= 0 && x < BIRD_W && y >= 0 && y < BIRD.length && at(x, y) !== '.';

// One dark pixel around every pixel of the bird, then the bird on top of it.
const paintBird = (ctx: CanvasRenderingContext2D, ox: number, oy: number) => {
  for (let y = -1; y < BIRD.length + 1; y++) {
    for (let x = -1; x < BIRD_W + 1; x++) {
      if (solid(x, y)) continue;
      let touches = false;
      for (let dy = -1; dy <= 1 && !touches; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (solid(x + dx, y + dy)) {
            touches = true;
            break;
          }
        }
      }
      if (touches) rect(ctx, ox + x, oy + y, 1, 1, OUTLINE);
    }
  }
  for (let y = 0; y < BIRD.length; y++) {
    for (let x = 0; x < BIRD_W; x++) {
      const ch = at(x, y);
      const ink = BIRD_INK[ch];
      if (ink) rect(ctx, ox + x, oy + y, 1, 1, ink);
    }
  }
};

// -------------------------------------------------------------------------------------------------- the bicycle

// A bar of the given thickness, straight from one point to the next, drawn in ink rather than in a mask: the
// bicycle is lines, and lines do not want an outline around them.
const bar = (ctx: CanvasRenderingContext2D, ox: number, oy: number, x0: number, y0: number, x1: number, y1: number, ink: string) => {
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) + 1;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    rect(ctx, ox + Math.round(x0 + (x1 - x0) * t), oy + Math.round(y0 + (y1 - y0) * t), 1, 1, ink);
  }
};

const wheel = (ctx: CanvasRenderingContext2D, ox: number, oy: number, c: { x: number; y: number }, spin: number) => {
  const cx = ox + c.x;
  const cy = oy + c.y;
  for (let y = -WHEEL_R; y <= WHEEL_R; y++) {
    for (let x = -WHEEL_R; x <= WHEEL_R; x++) {
      const d = Math.hypot(x + 0.5, y + 0.5);
      if (d > WHEEL_R || d <= WHEEL_R - 1.6) continue; // the tyre only: the inside of a wheel is see-through
      rect(ctx, cx + x, cy + y, 1, 1, TYRE);
    }
  }
  for (let i = 0; i < 3; i++) {
    const a = spin + (i * Math.PI * 2) / 3;
    for (let s = 1; s < WHEEL_R - 2; s++) {
      rect(ctx, Math.round(cx + Math.cos(a) * s), Math.round(cy + Math.sin(a) * s), 1, 1, SPOKE);
    }
  }
  rect(ctx, cx - 1, cy - 1, 2, 2, METAL);
};

// One leg. A pelican's leg is short and it is almost all shin, so the picture is: a thigh thrust forward out of
// the belly to a knee that sits well ahead of the hip, a joint at that knee, and then the shin dropping down and
// back to the pedal. The knee is the whole of the reading — without a blob marking the bend, a thigh and a shin
// of the same colour merge into one featureless bar, which is what every earlier version did.
const leg = (ctx: CanvasRenderingContext2D, ox: number, oy: number, hipX: number, hipY: number, angle: number, ink: string, joint: string) => {
  const px = CRANK.x + Math.cos(angle) * 4.5;
  const py = CRANK.y + Math.sin(angle) * 4.5;
  const kneeX = hipX + (px - hipX) * 0.55 + 5.4; // well forward of the hip, at every point of the circle
  const kneeY = hipY + (py - hipY) * 0.32; // and high, so the thigh runs out ahead rather than down
  const run = (ax: number, ay: number, bx: number, by: number, w: number) => {
    const steps = Math.ceil(Math.hypot(bx - ax, by - ay) * 2) + 1;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      rect(ctx, ox + Math.round(ax + (bx - ax) * t), oy + Math.round(ay + (by - ay) * t), 1, w, ink);
    }
  };
  bar(ctx, ox, oy, CRANK.x, CRANK.y, px, py, METAL); // the crank arm, out to the pedal
  rect(ctx, ox + Math.round(px) - 1, oy + Math.round(py) + 1, 4, 1, TYRE); // the pedal, under the foot
  run(hipX, hipY, kneeX, kneeY, 3); // the thigh
  rect(ctx, ox + Math.round(kneeX) - 1, oy + Math.round(kneeY) - 1, 3, 3, joint); // the knee, so the bend shows
  run(kneeX, kneeY, px, py, 2); // the shin
  const fx = ox + Math.round(px) - 1;
  const fy = oy + Math.round(py);
  rect(ctx, fx, fy, 4, 1, FOOT); // the webbed foot, flat on the pedal
  rect(ctx, fx + 4, fy, 1, 1, FOOT); // and a toe turned up at the front
};

// -------------------------------------------------------------------------------------------------- and together

export const drawRider = (
  ctx: CanvasRenderingContext2D,
  x: number,
  ground: number,
  spin: number,
  hop: number,
  lean: number,
) => {
  const y = Math.round(ground - hop);

  // A shadow on the paving, so the bird is standing on the path and not floating over it: a flat lens on the
  // ground, not a column of it.
  for (let i = -13; i <= 13; i++) {
    const h = Math.max(1, Math.round(2.4 - Math.abs(i) / 6));
    rect(ctx, x + i, y - h + 1, 1, h, 'rgba(40, 34, 28, 0.18)');
  }

  const ox = x - 18 + Math.round(lean);
  const oy = y - 40;

  wheel(ctx, ox, oy, REAR, spin);
  wheel(ctx, ox, oy, FRONT, spin);
  leg(ctx, ox, oy, 11, 19, spin + Math.PI, LEG_FAR, LEG_FAR_DARK); // the far leg, behind the frame
  bar(ctx, ox, oy, SEAT.x, SEAT.y, CRANK.x, CRANK.y, FRAME); // seat tube
  bar(ctx, ox, oy, SEAT.x, SEAT.y + 1, BAR.x, BAR.y, FRAME); // top tube
  bar(ctx, ox, oy, CRANK.x, CRANK.y, BAR.x, BAR.y + 1, FRAME); // down tube
  bar(ctx, ox, oy, SEAT.x, SEAT.y, REAR.x, REAR.y, FRAME); // seat stay
  bar(ctx, ox, oy, CRANK.x, CRANK.y, REAR.x, REAR.y, FRAME); // chain stay
  bar(ctx, ox, oy, BAR.x, BAR.y, FRONT.x, FRONT.y, FRAME); // fork
  for (let i = 0; i <= 12; i++) rect(ctx, ox + 6 + i, oy + 33, 1, 1, TYRE); // the chain
  rect(ctx, ox + CRANK.x - 2, oy + CRANK.y - 2, 4, 4, METAL); // the chainring

  paintBird(ctx, ox, oy);

  rect(ctx, ox + 8, oy + 20, 9, 2, TYRE); // the saddle, in front of the bird's belly
  rect(ctx, ox + 24, oy + 19, 6, 2, TYRE); // the handlebars
  rect(ctx, ox + 26, oy + 21, 2, 2, METAL); // the stem
  leg(ctx, ox, oy, 15, 19, spin, LEG, KNEE); // the near leg, in front of everything

  // A ruffle of feathers where the bird has just bumped something.
  if (hop > 0.5) {
    for (let i = 0; i < 6; i++) {
      const a = spin * 3 + i * 1.1;
      rect(ctx, x - 12 + Math.cos(a) * 7, y - 32 + Math.sin(a) * 6, 1, 1, FEATHER);
    }
  }
};