// The bird and its bicycle. The bicycle is drawn from lines, the bird is a little map of characters, and the
// whole thing is about thirty pixels tall.

import { rect, sprite } from './pixels';

const OUTLINE = '#2f2a33';
const FEATHER = '#f4f7f8';
const SHADE = '#c9d4da';
const BEAK = '#f2a13c';
const BEAK_DARK = '#c97a22';
const POUCH = '#efb298';
const EYE = '#241f27';
const LEG = '#e08a3c';
const FRAME = '#c0392b';
const TYRE = '#2c2f36';
const SPOKE = '#8e959c';

const PELICAN = [
  '...................oo.................',
  '..................oooooo..............',
  '.................owwwwwwwwo...........',
  '.................owwwwwwwwwwo.........',
  '.................owwewwwwwwwo.........',
  '.................owwwwwwwwwwKKKKKK....',
  '.................owwwwwwwwwKKKKKKKK...',
  '..................owwwwwwKKKKKKKKKK...',
  '...................ooowKKKKKKKKKKK....',
  '.....oo.............oKKpppppppKK......',
  '...oowwo............oKppppppppK.......',
  '..owwwwwwo..........oKpppppppK........',
  '.owwwwwwwwwo.........ooKKpppKK........',
  'owwwwwwwwwwwwo.........oKKKKK.........',
  'owwwwwsssswwwwo..........ooo..........',
  'owwwwssssswwwwwo......................',
  'owwwsssswwwwwwwwwo....................',
  '.owwsssswwwwwwwwwwwo..................',
  '.owwwsswwwwwwwwwwwwwo.................',
  '..owwwwwwwwwwwwwwwwwo.................',
  '...ooowwwwwwwwwwwwo...................',
  '.....oooowwwwwwwwo....................',
];

const INK: Record<string, string> = {
  o: OUTLINE,
  w: FEATHER,
  s: SHADE,
  e: EYE,
  K: BEAK_DARK,
  k: BEAK,
  p: POUCH,
};

// A line of pixels, thick enough to read at this size.
const limb = (
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  ink: string,
  thick = 2,
) => {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    rect(ctx, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, thick, thick, ink);
  }
};

const wheel = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, spin: number) => {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y);
      if (d > r + 0.4) continue;
      rect(ctx, cx + x, cy + y, 1, 1, d > r - 1.4 ? TYRE : d < r - 2.6 ? '#0000' : SPOKE);
    }
  }
  for (let i = 0; i < 3; i++) {
    const a = spin + (i * Math.PI * 2) / 3;
    limb(ctx, cx, cy, cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), SPOKE, 1);
  }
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

  // Bicycle. Rear wheel behind, front wheel in front, crank between them.
  wheel(ctx, x - 9, y - 7, 7, spin);
  wheel(ctx, x + 10, y - 7, 7, spin);
  const crank = { x: x + 1, y: y - 8 };
  limb(ctx, x - 9, y - 7, crank.x, crank.y, FRAME); // chain stay
  limb(ctx, crank.x, crank.y, x - 3, y - 15 + bob, FRAME); // seat tube
  limb(ctx, x - 3, y - 15 + bob, x + 8, y - 15 + bob, FRAME); // top tube
  limb(ctx, crank.x, crank.y, x + 8, y - 10 + bob, FRAME); // down tube
  limb(ctx, x + 8, y - 16 + bob, x + 10, y - 7, FRAME); // fork
  rect(ctx, x - 6, y - 17 + bob, 6, 2, OUTLINE); // saddle
  limb(ctx, x + 8, y - 16 + bob, x + 6, y - 19 + bob, OUTLINE, 1); // bar stem
  rect(ctx, x + 4, y - 20 + bob, 4, 1, OUTLINE); // handlebar

  // Legs, pedalling: the near one in front of the frame, the far one behind it.
  for (const phase of [Math.PI, 0]) {
    const a = spin + phase;
    const px = crank.x + Math.cos(a) * 4;
    const py = crank.y + Math.sin(a) * 4;
    const near = phase === 0;
    limb(ctx, x - 1, y - 14 + bob, px, py, near ? LEG : BEAK_DARK, 2);
    rect(ctx, px - 1, py, 3, 1, near ? LEG : BEAK_DARK); // webbed foot on the pedal
  }

  // Bird, leaning into the handlebars, tipped a little by the steering.
  sprite(ctx, PELICAN, INK, x - 12 + Math.round(tilt), y - 33 + bob + Math.round(Math.abs(tilt) * -0.4));
  rect(ctx, x - 12 + Math.round(tilt) + 21, y - 33 + bob - 1, 1, 1, BEAK); // a highlight on the beak

  if (hop > 0.5) {
    // Feathers, when something in the lane had other ideas.
    for (let i = 0; i < 5; i++) {
      const a = spin * 3 + i * 1.3;
      rect(ctx, x - 14 + Math.cos(a) * 6, y - 26 + Math.sin(a) * 5, 1, 1, FEATHER);
    }
  }
};