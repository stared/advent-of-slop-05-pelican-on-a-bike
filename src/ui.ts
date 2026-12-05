// The interface, drawn in the same pixels as everything else: the distance and speed in the corners, the
// menu before the ride, and the card after it. No DOM text anywhere in the game.

import { H, W, rect } from './pixels';
import { drawText, drawTextCentred, drawTextShadowed, textWidth } from './font';

const PANEL = 'rgba(10, 16, 24, 0.86)';
const EDGE = '#8fb6c9';
const EDGE_DARK = '#3d5a6b';
const INK = '#eef4f8';
const DIM = '#a6b6c4';
const LIT = '#ffd479';
const BUTTON = '#17394c';
const BUTTON_EDGE = '#6f97ab';

export const SPEED_MIN = 2.5; // kilometres an hour, at the slow end of the lever
export const SPEED_MAX = 9;

// --------------------------------------------------------------------------------------------- the corners

// How far along the promenade we are, in kilometres, and a thin bar for how much of it is left.
export const drawHud = (ctx: CanvasRenderingContext2D, km: number, total: number) => {
  drawTextShadowed(ctx, `${km.toFixed(2)} KM`, 5, 4, INK);
  const bar = 44;
  rect(ctx, 5, 13, bar, 3, 'rgba(10, 16, 24, 0.65)');
  rect(ctx, 5, 13, bar, 1, EDGE_DARK);
  const filled = Math.round((bar - 2) * Math.min(1, Math.max(0, km / total)));
  if (filled > 0) rect(ctx, 6, 14, filled, 1, EDGE);
};

// The speed, as a row of pixels and a number. Left and right arrows move it.
export const drawSpeed = (ctx: CanvasRenderingContext2D, kmh: number) => {
  drawTextShadowed(ctx, `${kmh.toFixed(1)} KM/H`, 5, H - 20, INK);
  const steps = 12;
  const filled = Math.round(((Math.min(SPEED_MAX, Math.max(SPEED_MIN, kmh)) - SPEED_MIN) / (SPEED_MAX - SPEED_MIN)) * steps);
  rect(ctx, 5, H - 11, steps * 4, 4, 'rgba(10, 16, 24, 0.65)');
  for (let i = 0; i < steps; i++) {
    if (i >= filled) continue;
    rect(ctx, 6 + i * 4, H - 10, 3, 2, i < steps * 0.7 ? EDGE : LIT);
  }
};

export const drawHint = (ctx: CanvasRenderingContext2D, text: string) => {
  drawTextShadowed(ctx, text, W - textWidth(text) - 5, H - 11, DIM);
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

// Where to start. Up and down choose, and the chosen one gets an arrow and a colour.
export const drawMenu = (ctx: CanvasRenderingContext2D, places: readonly string[], chosen: number) => {
  const { x, y } = panel(ctx, 168, 96);
  drawTextCentred(ctx, 'PELICAN ON A BIKE', W / 2, y + 9, INK);
  drawTextCentred(ctx, 'WEST BANK OF THE VISTULA', W / 2, y + 20, DIM);
  places.forEach((place, i) => {
    const at = y + 36 + i * 11;
    const on = i === chosen;
    drawText(ctx, on ? '>' : ' ', x + 22, at, on ? LIT : DIM);
    drawText(ctx, place, x + 32, at, on ? LIT : DIM);
  });
  drawTextCentred(ctx, 'ENTER TO RIDE', W / 2, y + 36 + places.length * 11 + 6, INK);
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
  const { y } = panel(ctx, 176, 66);
  drawTextCentred(ctx, 'END OF THE PROMENADE', W / 2, y + 10, INK);
  drawTextCentred(ctx, `YOU RODE ${km.toFixed(2)} KM`, W / 2, y + 26, LIT);
  return button(ctx, W / 2, y + 42, 'RIDE AGAIN');
};

export type Spot = { x: number; y: number; w: number; h: number };

export const spotAt = (spot: Spot | null, x: number, y: number) =>
  spot !== null && x >= spot.x && x < spot.x + spot.w && y >= spot.y && y < spot.y + spot.h;
