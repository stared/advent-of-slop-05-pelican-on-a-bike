// The interface, drawn in the same pixels as everything else: the distance and speed in the corners, the
// menu before the ride, and the card after it. No DOM text anywhere in the game.

import { H, W, rect, sprite } from './pixels';
import { drawTextCentred, drawTextShadowed, textWidth } from './font';

const PANEL = 'rgba(10, 16, 24, 0.86)';
const EDGE = '#8fb6c9';
const EDGE_DARK = '#3d5a6b';
const INK = '#eef4f8';
const DIM = '#a6b6c4';
const LIT = '#ffd479';
const BUTTON = '#17394c';
const BUTTON_EDGE = '#6f97ab';

export const SPEED_MIN = 10; // kilometres an hour, at the slow end of the lever: a stroll beside the river
export const SPEED_MAX = 32; // and at the other end, a pelican with somewhere to be

// -------------------------------------------------------------------------------------------------- hearts

const HEART_FULL = [
  '.rr.rr.',
  'rrrrrrr',
  'rrrrrrr',
  '.rrrrr.',
  '..rrr..',
  '...r...',
];
const HEART_LIT = [
  '.rr.rr.',
  'rwwrrrr',
  'rrrrrrr',
  '.rrrrr.',
  '..rrr..',
  '...r...',
];
const HEART_SPENT = [
  '.oo.oo.',
  'o....o.',
  'o....o.',
  '.o..o..',
  '..oo...',
  '...o...',
];
const HEART_INK: Record<string, string> = { r: '#e04a3d', w: '#ff9384', o: '#59636e' };

export const drawHearts = (ctx: CanvasRenderingContext2D, left: number, of: number, flash: number) => {
  for (let i = 0; i < of; i++) {
    const full = i < left;
    const justLost = full && flash > 0 && i === left;
    sprite(ctx, full ? (justLost ? HEART_LIT : HEART_FULL) : HEART_SPENT, HEART_INK, W - 7 - (of - i) * 9, 5);
  }
};

// --------------------------------------------------------------------------------------------- the corners

// How far along the promenade we are, in kilometres. An odometer, not a countdown: it only ever goes up.
export const drawHud = (ctx: CanvasRenderingContext2D, km: number) => {
  drawTextShadowed(ctx, `${km.toFixed(2)} KM`, 5, 4, INK);
};

// The speed as a number under the odometer, and nothing else: a bar beside the number it counts is the same
// information twice, and the left and right arrows are said on the menu instead of shouted at every frame.
export const drawSpeed = (ctx: CanvasRenderingContext2D, kmh: number) => {
  drawTextShadowed(ctx, `${kmh.toFixed(1)} KM/H`, 5, 14, INK);
};

// The purse, under the hearts: what has been picked up. A hundred coins buy a feather back, which the menu
// says once; a bar creeping along next to the count would be the same news a second time.
export const drawCoins = (ctx: CanvasRenderingContext2D, coins: number) => {
  drawTextShadowed(ctx, String(Math.min(coins, 100)).padStart(3, '0'), W - 23, 14, LIT);
  const glyph = ['.ggg.', 'gwwgg', 'ggggg', 'ggggg', '.ggg.'];
  sprite(ctx, glyph, { g: '#d9a441', w: '#f6d894' }, W - 31, 14);
};

// The name of the place we are passing, in a shaded strip along the bottom of the picture over the water where
// nothing else is drawn, and always in the same place so the eye is not chased across the sky. It fades in as
// the sight comes round and out again as it goes by.
export const drawSignpost = (ctx: CanvasRenderingContext2D, name: string, near: number) => {
  const a = Math.min(1, near * 1.6);
  const wide = textWidth(name) + 10;
  const x = Math.round((W - wide) / 2);
  const y = H - 15;
  rect(ctx, x, y, wide, 13, `rgba(8, 14, 22, ${(0.62 * a).toFixed(3)})`);
  rect(ctx, x, y, wide, 1, `rgba(143, 182, 201, ${(0.7 * a).toFixed(3)})`);
  drawTextShadowed(ctx, name, x + 5, y + 3, `rgba(240, 246, 250, ${a.toFixed(3)})`, `rgba(6, 10, 16, ${a.toFixed(3)})`);
};

// --------------------------------------------------------------------------------------------- the panels

const framed = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
  rect(ctx, x + 2, y + 2, w, h, 'rgba(6, 10, 16, 0.5)'); // a shadow, so the panel lifts off the picture
  rect(ctx, x, y, w, h, PANEL);
  rect(ctx, x, y, w, 1, EDGE);
  rect(ctx, x, y + h - 1, w, 1, EDGE_DARK);
  rect(ctx, x, y, 1, h, EDGE);
  rect(ctx, x + w - 1, y, 1, h, EDGE_DARK);
};

const panel = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  const x = Math.round((W - w) / 2);
  const y = Math.round((H - h) / 2);
  framed(ctx, x, y, w, h);
  return { x, y };
};

// --------------------------------------------------------------------------------------------- the menu

// Where to start: a line of dots, one for each of the four places, the chosen one lit and ringed and the rest
// dim. Only the chosen place is spelled out, above the dots, so the panel is a name and a row of dots instead
// of four names and the picture behind them.
const MENU_W = 146;
const MENU_H = 44;
const MENU_DOT = 9; // centre to centre, along the line
const menuTop = () => Math.round((H - MENU_H) / 2) - 24; // high enough that the panel clears the bird's head, so
// the bird rides in front of it and the words stay readable
const menuDotsY = () => menuTop() + 25;
const menuDotsLeft = (n: number) => Math.round((W - (n * MENU_DOT - (MENU_DOT - 5))) / 2);

// Which dot a tap landed on, or -1. Tapping a dot chooses it; the arrows do the same thing.
export const menuDotAt = (x: number, y: number, n: number) => {
  const at = menuDotsY();
  if (y < at - 5 || y > at + 6) return -1;
  const i = Math.floor((x - menuDotsLeft(n)) / MENU_DOT);
  return i >= 0 && i < n ? i : -1;
};

// Whether a tap landed on the words that start the ride, so a phone can both choose and set off.
export const menuGoAt = (y: number) => y >= menuTop() + MENU_H - 14 && y <= menuTop() + MENU_H - 4;

export const drawMenu = (ctx: CanvasRenderingContext2D, places: readonly string[], chosen: number) => {
  const y = menuTop();
  framed(ctx, Math.round((W - MENU_W) / 2), y, MENU_W, MENU_H);
  drawTextCentred(ctx, places[chosen] ?? '', W / 2, y + 9, LIT);

  const n = places.length;
  const left = menuDotsLeft(n);
  const at = menuDotsY();
  for (let i = 0; i < n; i++) {
    const cx = left + i * MENU_DOT + 2;
    if (i !== chosen) {
      rect(ctx, cx - 1, at - 1, 3, 3, DIM);
      continue;
    }
    rect(ctx, cx - 3, at - 4, 7, 1, EDGE); // the ring round the chosen one
    rect(ctx, cx - 3, at + 3, 7, 1, EDGE);
    rect(ctx, cx - 4, at - 3, 1, 6, EDGE);
    rect(ctx, cx + 3, at - 3, 1, 6, EDGE);
    rect(ctx, cx - 2, at - 2, 5, 5, LIT);
  }
  drawTextCentred(ctx, 'ENTER TO RIDE', W / 2, y + MENU_H - 12, INK);
};

// The four arrows, in a row in the corner, always there and never labelled. Each is a four-row tapering head
// and a short shaft, so the silhouette is a triangle on a stem and not a cross. Translucent grey, one pixel of
// air between them, and nothing drawn behind. They are a hint and buttons both: a tap on one does what it
// says (see keyAt), which is how a finger changes speed, because a finger has no arrow keys.
const ARROW_UP = ['...#...', '..###..', '.#####.', '#######', '...#...', '...#...', '...#...'];
const ARROW_DOWN = ['...#...', '...#...', '...#...', '#######', '.#####.', '..###..', '...#...'];
const ARROW_LEFT = ['...#...', '..##...', '.###...', '#######', '.###...', '..##...', '...#...'];
const ARROW_RIGHT = ['...#...', '...##..', '...###.', '#######', '...###.', '...##..', '...#...'];
const ARROW_INK: Record<string, string> = { '#': 'rgba(222, 231, 238, 0.62)' };
const ARROW_W = 7;
const ARROW_STEP = ARROW_W + 1;

// Where the row stands, so a tap can be tested against the same squares the arrows are drawn on.
const KEYS_LEFT = W - 5 - (3 * ARROW_STEP + ARROW_W);
const KEYS_TOP = H - 10;

export type Key = 'up' | 'down' | 'left' | 'right';
const KEYS: readonly Key[] = ['up', 'down', 'left', 'right'];

// Which arrow a tap landed on, or null. The box around each arrow is a pixel wider than the arrow on every
// side, and a few pixels of air above and below, because a finger is not a mouse pointer and the row is small.
export const keyAt = (x: number, y: number): Key | null => {
  if (y < KEYS_TOP - 3 || y > KEYS_TOP + ARROW_W + 3) return null;
  for (let i = 0; i < KEYS.length; i++) {
    const left = KEYS_LEFT + i * ARROW_STEP - 1;
    if (x >= left && x <= left + ARROW_W + 1) return KEYS[i] as Key;
  }
  return null;
};

export const drawKeys = (ctx: CanvasRenderingContext2D) => {
  const arrows = [ARROW_UP, ARROW_DOWN, ARROW_LEFT, ARROW_RIGHT];
  arrows.forEach((arrow, i) => sprite(ctx, arrow, ARROW_INK, KEYS_LEFT + i * ARROW_STEP, KEYS_TOP));
};

// --------------------------------------------------------------------------------------------- the card

const button = (ctx: CanvasRenderingContext2D, x: number, y: number, label: string): { x: number; y: number; w: number; h: number } => {
  const w = textWidth(label) + 20;
  const h = 15;
  const left = Math.round(x - w / 2);
  rect(ctx, left, y, w, h, BUTTON);
  rect(ctx, left, y, w, 1, BUTTON_EDGE);
  rect(ctx, left, y + h - 1, w, 1, EDGE_DARK);
  rect(ctx, left, y, 1, h, BUTTON_EDGE);
  rect(ctx, left + w - 1, y, 1, h, EDGE_DARK);
  drawTextCentred(ctx, label, x, y + 4, INK);
  return { x: left, y, w, h };
};

// The card at the end, and it has to answer the only question the player is left with: why did it end? So it
// names the thing that took the last feather, counts the bumps, and says what the coins were for.
export const drawEnd = (
  ctx: CanvasRenderingContext2D,
  km: number,
  info: { cause: string; bumps: number; coins: number },
) => {
  const { y } = panel(ctx, 208, 76);
  drawTextCentred(ctx, 'OUT OF FEATHERS', W / 2, y + 7, INK);
  drawTextCentred(ctx, info.cause, W / 2, y + 20, LIT);
  drawTextCentred(ctx, `${info.bumps} BUMPS OVER ${km.toFixed(2)} KM`, W / 2, y + 33, INK);
  drawTextCentred(ctx, `${info.coins} COINS COLLECTED`, W / 2, y + 45, DIM);
  return button(ctx, W / 2, y + 57, 'RIDE AGAIN');
};

export type Spot = { x: number; y: number; w: number; h: number };

export const spotAt = (spot: Spot | null, x: number, y: number) =>
  spot !== null && x >= spot.x && x < spot.x + spot.w && y >= spot.y && y < spot.y + spot.h;
