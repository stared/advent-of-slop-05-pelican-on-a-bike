// The bird and its bicycle. Built out of ovals and thick lines rather than one big map, because a pelican is
// mostly silhouette: a round body, an S-neck, and a bill with a pouch hanging under it. Three things carry the
// whole reading at this size — the long orange bill, the pouch sagging below it, and the black tail and wing
// tips. Everything else is optional.

import { rect } from './pixels';

const OUTLINE = '#2f2a33';
const FEATHER = '#f7fafb';
const SHADE = '#cdd8de';
const TIP = '#3b4048'; // the black flight feathers and tail every pelican has
const BEAK = '#f5a83a';
const BEAK_DARK = '#c2761d';
const POUCH = '#f6c3a4';
const POUCH_DARK = '#cd8d72';
const EYE = '#241f27';
const LEG = '#e08a3c';
const FRAME = '#d24435';
const TYRE = '#2c2f36';
const SPOKE = '#9aa1a8';

// A filled ellipse, row by row, so the edges stay crisp.
const oval = (ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, ink: string) => {
  for (let y = -ry; y <= ry; y++) {
    const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.5)) ** 2)));
    rect(ctx, cx - half, cy + y, half * 2 + 1, 1, ink);
  }
};

const ovalled = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  ink: string,
) => {
  oval(ctx, cx, cy, rx + 1, ry + 1, OUTLINE);
  oval(ctx, cx, cy, rx, ry, ink);
};

// A line of pixels, thick enough to read at this size, with a dark edge so it does not dissolve into the
// scenery behind it.
const limb = (
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  ink: string,
  thick = 2,
  edge = true,
) => {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  if (edge) {
    for (let i = 0; i <= steps; i++) {
      const t = steps === 0 ? 0 : i / steps;
      rect(ctx, x0 + (x1 - x0) * t - 0.5, y0 + (y1 - y0) * t - 0.5, thick + 1, thick + 1, OUTLINE);
    }
  }
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    rect(ctx, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, thick, thick, ink);
  }
};

// A neck that bends: a pelican's is an S, not a stick, and the bend is most of what tells the two apart.
const neck = (ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, ink: string) => {
  const midX = x0 + (x1 - x0) * 0.45;
  const midY = y0 + (y1 - y0) * 0.5;
  limb(ctx, x0, y0, midX + 2, midY + 1, ink, 4);
  limb(ctx, midX + 2, midY + 1, midX - 1, midY - 3, ink, 4);
  limb(ctx, midX - 1, midY - 3, x1, y1, ink, 3);
};

const wheel = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, spin: number) => {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y);
      if (d > r + 0.4) continue;
      rect(ctx, cx + x, cy + y, 1, 1, d > r - 1.8 ? TYRE : d < 1.5 ? SPOKE : '#0000');
    }
  }
  for (let i = 0; i < 3; i++) {
    const a = spin + (i * Math.PI * 2) / 3;
    limb(ctx, cx, cy, cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), SPOKE, 1, false);
  }
  rect(ctx, cx - 1, cy - 1, 2, 2, OUTLINE);
};

export const drawRider = (
  ctx: CanvasRenderingContext2D,
  x: number,
  ground: number,
  spin: number,
  hop: number,
  tilt: number,
) => {
  const y = Math.round(ground - hop);
  const bob = Math.round(Math.sin(spin * 2) * 0.5);
  const bx = x + Math.round(tilt); // the bird shifts with the lane change, the bicycle does not

  // ---------------------------------------------------------------------------------------- the bicycle
  const rear = { x: x - 8, y: y - 6 };
  const front = { x: x + 9, y: y - 6 };
  const crank = { x, y: y - 7 };
  const seat = { x: x - 4, y: y - 17 + bob };
  const bar = { x: x + 6, y: y - 17 + bob };

  wheel(ctx, rear.x, rear.y, 6, spin);
  wheel(ctx, front.x, front.y, 6, spin);

  limb(ctx, rear.x, rear.y, crank.x, crank.y, FRAME, 2); // chain stay
  limb(ctx, crank.x, crank.y, seat.x, seat.y, FRAME, 2); // seat tube
  limb(ctx, seat.x, seat.y, bar.x, bar.y, FRAME, 2); // top tube
  limb(ctx, crank.x, crank.y, bar.x, bar.y, FRAME, 2); // down tube
  limb(ctx, bar.x, bar.y - 1, front.x, front.y, FRAME, 2); // fork
  rect(ctx, seat.x - 3, seat.y - 2, 6, 2, OUTLINE); // saddle
  limb(ctx, bar.x, bar.y - 1, bar.x + 1, bar.y - 4, OUTLINE, 1, false); // stem
  rect(ctx, bar.x - 1, bar.y - 5, 5, 1, OUTLINE); // handlebar

  // ---------------------------------------------------------------------------------------- the legs
  for (const phase of [Math.PI, 0]) {
    const a = spin + phase;
    const px = crank.x + Math.cos(a) * 3;
    const py = crank.y + Math.sin(a) * 3;
    const near = phase === 0;
    limb(ctx, x - 3, y - 19 + bob, px, py, near ? LEG : BEAK_DARK, 2, near);
    rect(ctx, px - 1, py, 3, 1, near ? LEG : BEAK_DARK); // webbed foot on the pedal
  }

  // ---------------------------------------------------------------------------------------- the bird
  const bodyY = y - 23 + bob;

  // Tail first, so the body overlaps its root: a wedge of black behind and below the body.
  limb(ctx, bx - 8, bodyY - 3, bx - 16, bodyY + 1, TIP, 4);
  ovalled(ctx, bx - 2, bodyY, 8, 6, FEATHER);
  oval(ctx, bx - 3, bodyY + 2, 5, 3, SHADE);
  limb(ctx, bx - 6, bodyY + 2, bx - 13, bodyY + 4, TIP, 2, false); // black primaries trailing

  // A wing folded over the back and pushed forward onto the handlebars: the one thing that says "riding",
  // not "standing". Grey rather than white, or it disappears into the body.
  limb(ctx, bx - 4, bodyY - 1, bar.x, bar.y - 4, SHADE, 3, false);
  limb(ctx, bx - 4, bodyY - 1, bx + 2, bodyY - 3, FEATHER, 2, false);
  rect(ctx, bar.x - 1, bar.y - 5, 3, 2, TIP); // the black wrist at the grip

  // Neck, head, bill. The head sits high and forward, the bill runs on almost level with the ground.
  const headX = bx + 9;
  const headY = bodyY - 12;
  neck(ctx, bx + 2, bodyY - 4, headX - 2, headY + 2, FEATHER);

  // The bill: long, straight, tapering, with the little hook at the end that no other bird has. Drawn first,
  // because the pouch has to hang off its underside with no gap.
  const billY: number[] = [];
  const billT: number[] = [];
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    const thick = Math.max(1, Math.round(3 - t * 2.2));
    const top = headY - 2 + Math.round(t * 2);
    billY.push(top);
    billT.push(thick);
    rect(ctx, headX + 3 + i, top, 1, thick, i > 11 ? BEAK_DARK : BEAK);
  }
  rect(ctx, headX + 16, headY - 1, 2, 2, BEAK_DARK); // the hook

  // The pouch: a sag hanging from the whole length of the lower bill, deepest past the middle, swinging a
  // little with the pedalling. It has to touch the bill or it reads as a separate object.
  const SAG = [1, 3, 4, 4, 4, 3, 3, 2, 1, 1, 0, 0, 0, 0];
  const swing = Math.round(Math.sin(spin * 2) * 0.8);
  for (let i = 0; i < 14; i++) {
    const depth = SAG[i] ?? 0;
    if (depth <= 0) continue;
    const top = (billY[i] ?? 0) + (billT[i] ?? 1) + swing;
    rect(ctx, headX + 3 + i, top, 1, depth, POUCH_DARK);
    rect(ctx, headX + 3 + i, top, 1, Math.max(1, depth - 1), POUCH);
  }

  ovalled(ctx, headX, headY, 4, 4, FEATHER);
  rect(ctx, headX - 5, headY - 3, 3, 1, SHADE); // a ruffled crest at the back of the head
  rect(ctx, headX + 2, headY - 1, 1, 1, EYE);

  if (hop > 0.5) {
    // Feathers, when something in the lane had other ideas.
    for (let i = 0; i < 5; i++) {
      const a = spin * 3 + i * 1.3;
      rect(ctx, x - 12 + Math.cos(a) * 6, y - 24 + Math.sin(a) * 5, 1, 1, FEATHER);
    }
  }
};