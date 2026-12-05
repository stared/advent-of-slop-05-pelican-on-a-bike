// The interface, drawn in the same pixels as everything else: the distance and speed in the corners, the
// menu before the ride, and the card after it. No DOM text anywhere in the game.

import { H, W, rect, sprite } from './pixels';
import { drawText, drawTextCentred, drawTextShadowed, textWidth } from './font';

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

// The speed, as a row of pixels and a number, tucked under the odometer in the corner where the sky is clean.
// Left and right arrows move it. It used to sit down by the water and the river's boats kept sailing through it.
export const drawSpeed = (ctx: CanvasRenderingContext2D, kmh: number) => {
  drawTextShadowed(ctx, `${kmh.toFixed(1)} KM/H`, 5, 14, INK);
  const steps = 12;
  const filled = Math.round(((Math.min(SPEED_MAX, Math.max(SPEED_MIN, kmh)) - SPEED_MIN) / (SPEED_MAX - SPEED_MIN)) * steps);
  rect(ctx, 5, 23, steps * 4 + 2, 5, 'rgba(10, 16, 24, 0.5)');
  for (let i = 0; i < steps; i++) {
    if (i >= filled) continue;
    rect(ctx, 6 + i * 4, 24, 3, 3, i < steps * 0.7 ? EDGE : LIT);
  }
};

// The controls, in the corner over the water. It needs a backing of its own: the river's boats sail straight
// through that corner and white letters on a white hull are nothing at all.
export const drawHint = (ctx: CanvasRenderingContext2D, text: string) => {
  const wide = textWidth(text);
  const x = W - wide - 5;
  rect(ctx, x - 3, H - 14, wide + 6, 11, 'rgba(8, 14, 22, 0.4)');
  drawText(ctx, text, x, H - 11, DIM);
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

// Where to start. Up and down choose, and the chosen one gets an arrow and a colour. As little of the
// picture covered as will hold four names and one instruction.
const MENU_W = 116;
const menuTop = (n: number) => Math.round((H - (32 + n * 10)) / 2) - 8;

// Which row of the menu a tap landed on, or -1.
export const menuRowAt = (y: number, n: number) => {
  const i = Math.floor((y - (menuTop(n) + 5)) / 10);
  return i >= 0 && i < n ? i : -1;
};

export const drawMenu = (ctx: CanvasRenderingContext2D, places: readonly string[], chosen: number) => {
  const w = MENU_W;
  const h = 32 + places.length * 10;
  const x = Math.round((W - w) / 2);
  const y = menuTop(places.length);
  framed(ctx, x, y, w, h);
  places.forEach((place, i) => {
    const at = y + 8 + i * 10;
    const on = i === chosen;
    drawText(ctx, on ? '>' : ' ', x + 13, at, on ? LIT : DIM);
    drawText(ctx, place, x + 23, at, on ? LIT : DIM);
  });
  drawTextCentred(ctx, 'ENTER TO RIDE', W / 2, y + h - 13, INK);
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

export const drawEnd = (ctx: CanvasRenderingContext2D, km: number) => {
  const { y } = panel(ctx, 124, 58);
  drawTextCentred(ctx, 'OUT OF FEATHERS', W / 2, y + 8, INK);
  drawTextCentred(ctx, `YOU RODE ${km.toFixed(2)} KM`, W / 2, y + 21, LIT);
  return button(ctx, W / 2, y + 34, 'RIDE AGAIN');
};

export type Spot = { x: number; y: number; w: number; h: number };

export const spotAt = (spot: Spot | null, x: number, y: number) =>
  spot !== null && x >= spot.x && x < spot.x + spot.w && y >= spot.y && y < spot.y + spot.h;
