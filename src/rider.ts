// The bird and its bicycle. Built out of ovals and thick lines rather than one big map, because a pelican is
// mostly silhouette: a round body, an S-neck, and a bill with a pouch hanging under it. Three things carry the
// whole reading at this size — the long orange bill, the pouch sagging below it, and the black tail and wing
// tips. Everything else is optional.
//
// The colours are kept apart on purpose: white feathers, black flight feathers, an orange bill, dark grey
// legs, and a red bicycle. Two warm colours next to each other would turn into one blob.

import { rect } from './pixels';

const OUTLINE = '#2f2a33';
const FEATHER = '#f7fafb';
const SHADE = '#cdd8de';
const TIP = '#33383f'; // the black flight feathers and tail every pelican has
const BEAK = '#f5a83a';
const BEAK_DARK = '#c2761d';
const POUCH = '#f6c3a4';
const POUCH_DARK = '#cd8d72';
const EYE = '#241f27';
const LEG = '#565c66'; // dark, so the legs read against both the white body and the red frame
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

const ovalled = (ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, ink: string) => {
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
      rect(ctx, Math.round(x0 + (x1 - x0) * t) - 1, Math.round(y0 + (y1 - y0) * t) - 1, thick + 2, thick + 2, OUTLINE);
    }
  }
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    rect(ctx, Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), thick, thick, ink);
  }
};

// The bicycle, drawn as one clean diamond: two triangles and a fork. Everything else happens around it.
const bicycle = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  spin: number,
  bob: number,
) => {
  const rear = { x: x - 9, y: y - 6 };
  const front = { x: x + 9, y: y - 6 };
  const crank = { x, y: y - 8 };
  const seat = { x: x - 5, y: y - 18 + bob };
  const bar = { x: x + 7, y: y - 18 + bob };

  wheel(ctx, rear.x, rear.y, 6, spin);
  wheel(ctx, front.x, front.y, 6, spin);

  limb(ctx, rear.x, rear.y, crank.x, crank.y, FRAME, 2); // chain stay
  limb(ctx, seat.x, seat.y, rear.x, rear.y, FRAME, 2); // seat stay
  limb(ctx, crank.x, crank.y, seat.x, seat.y, FRAME, 2); // seat tube
  limb(ctx, seat.x, seat.y, bar.x, bar.y, FRAME, 2); // top tube
  limb(ctx, crank.x, crank.y, bar.x, bar.y, FRAME, 2); // down tube
  limb(ctx, bar.x, bar.y, front.x, front.y, FRAME, 2); // fork
  rect(ctx, seat.x - 3, seat.y - 3, 6, 2, OUTLINE); // saddle
  rect(ctx, bar.x - 1, bar.y - 4, 4, 2, OUTLINE); // handlebar
  rect(ctx, x - 1, y - 9, 3, 3, OUTLINE); // the chainring

  return { crank, bar };
};

const wheel = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, spin: number) => {
  for (let yy = -r; yy <= r; yy++) {
    for (let xx = -r; xx <= r; xx++) {
      const d = Math.hypot(xx, yy);
      if (d > r + 0.4) continue;
      rect(ctx, cx + xx, cy + yy, 1, 1, d > r - 1.8 ? TYRE : d < 1.5 ? SPOKE : '#0000');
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

  const { crank, bar } = bicycle(ctx, x, y, spin, bob);

  // ---------------------------------------------------------------------------------------- the legs
  // Both of them, one behind the other, turning with the pedals.
  for (const phase of [Math.PI, 0]) {
    const a = spin + phase;
    const px = crank.x + Math.cos(a) * 3;
    const py = crank.y + Math.sin(a) * 3;
    const near = phase === 0;
    limb(ctx, x - 3, y - 20 + bob, px, py, near ? LEG : '#3d434b', 2, near);
    rect(ctx, px - 1, py, 3, 1, near ? LEG : '#3d434b'); // a webbed foot on the pedal
  }

  // ---------------------------------------------------------------------------------------- the bird
  const bodyY = y - 25 + bob;

  // Tail first, so the body overlaps its root: a wedge of black trailing behind and below.
  limb(ctx, bx - 7, bodyY - 1, bx - 15, bodyY + 3, TIP, 3);
  limb(ctx, bx - 8, bodyY + 1, bx - 14, bodyY + 5, TIP, 2, false);
  ovalled(ctx, bx - 1, bodyY, 8, 6, FEATHER);
  oval(ctx, bx - 2, bodyY + 2, 5, 3, SHADE);

  // A wing folded over the back: grey, tapered, with the black primaries at the trailing edge. White on
  // white would disappear, so this is the one part of the bird that is not.
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    rect(ctx, bx - 7 + i, bodyY - 3 + Math.round(t * 2), 1, Math.max(1, Math.round(5 - t * 3)), SHADE);
  }
  limb(ctx, bx - 7, bodyY + 1, bx - 12, bodyY + 3, TIP, 2, false); // primaries
  limb(ctx, bx + 1, bodyY - 2, bar.x - 1, bar.y - 4, SHADE, 2, false); // the wing pushed forward to the bars
  rect(ctx, bar.x - 2, bar.y - 5, 3, 2, TIP); // the black wrist at the grip

  // Neck, head, bill. The neck is an S, and the head sits high and forward of the shoulders.
  const headX = bx + 9;
  const headY = bodyY - 11;
  limb(ctx, bx + 2, bodyY - 3, bx + 5, bodyY - 7, FEATHER, 4);
  limb(ctx, bx + 5, bodyY - 7, bx + 4, bodyY - 10, FEATHER, 4);
  limb(ctx, bx + 4, bodyY - 10, headX - 2, headY + 2, FEATHER, 3);

  // The bill: long, straight, tapering, with the little hook at the end that no other bird has. Drawn first,
  // because the pouch has to hang off its underside with no gap.
  const billY: number[] = [];
  const billT: number[] = [];
  for (let i = 0; i < 13; i++) {
    const t = i / 12;
    const thick = Math.max(1, Math.round(3 - t * 2.2));
    const top = headY - 2 + Math.round(t * 2);
    billY.push(top);
    billT.push(thick);
    rect(ctx, headX + 3 + i, top, 1, thick, i > 10 ? BEAK_DARK : BEAK);
  }
  rect(ctx, headX + 15, headY - 1, 2, 2, BEAK_DARK); // the hook

  // The pouch: a sag hanging from the whole length of the lower bill, deepest past the middle, swinging a
  // little with the pedalling. It has to touch the bill or it reads as a separate object.
  const SAG = [1, 3, 4, 5, 4, 4, 3, 2, 1, 1, 0, 0, 0];
  const swing = Math.round(Math.sin(spin * 2) * 0.8);
  for (let i = 0; i < 13; i++) {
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
      rect(ctx, x - 12 + Math.cos(a) * 6, y - 26 + Math.sin(a) * 5, 1, 1, FEATHER);
    }
  }
};