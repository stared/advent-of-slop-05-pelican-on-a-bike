// The interface, drawn in the same pixels as everything else: the distance readout in the corner, and the two
// panels — before the ride and after it — with their one button each. No DOM text anywhere in the game.

import { H, W, rect } from './pixels';
import { drawText, drawTextCentred, drawTextShadowed, textWidth } from './font';

export type ButtonId = 'go' | 'again';

export type Button = { id: ButtonId; x: number; y: number; w: number; h: number };

const PANEL = 'rgba(10, 16, 24, 0.84)';
const EDGE = '#8fb6c9';
const EDGE_DARK = '#3d5a6b';
const INK = '#eef4f8';
const DIM = '#a6b6c4';
const BUTTON = '#17394c';
const BUTTON_EDGE = '#6f97ab';

// --------------------------------------------------------------------------------------------- the corner

// How far along the promenade we are, in kilometres, and a thin bar for how much of it is left.
export const drawHud = (ctx: CanvasRenderingContext2D, km: number, total: number) => {
  drawTextShadowed(ctx, `${km.toFixed(2)} KM`, 5, 4, INK);
  const bar = 44;
  rect(ctx, 5, 13, bar, 3, 'rgba(10, 16, 24, 0.65)');
  rect(ctx, 5, 13, bar, 1, EDGE_DARK);
  const filled = Math.round((bar - 2) * Math.min(1, Math.max(0, km / total)));
  if (filled > 0) rect(ctx, 6, 14, filled, 1, EDGE);
};

// The controls, once, in the corner, for as long as the ride is on.
export const drawHint = (ctx: CanvasRenderingContext2D, text: string) => {
  drawTextShadowed(ctx, text, 5, H - 10, DIM);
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

const button = (ctx: CanvasRenderingContext2D, id: ButtonId, label: string, cx: number, y: number): Button => {
  const w = textWidth(label) + 18;
  const h = 15;
  const x = Math.round(cx - w / 2);
  rect(ctx, x, y, w, h, BUTTON);
  rect(ctx, x, y, w, 1, BUTTON_EDGE);
  rect(ctx, x, y + h - 1, w, 1, EDGE_DARK);
  rect(ctx, x, y, 1, h, BUTTON_EDGE);
  rect(ctx, x + w - 1, y, 1, h, EDGE_DARK);
  drawTextCentred(ctx, label, cx, y + 4, INK);
  return { id, x, y, w, h };
};

// One panel: a title, a few lines of words, and the button that starts or restarts the ride.
export const drawPanel = (
  ctx: CanvasRenderingContext2D,
  id: ButtonId,
  title: string,
  lines: readonly string[],
  label: string,
): Button => {
  const w = 186;
  const h = 30 + lines.length * 10 + 15 + 10;
  const x = Math.round((W - w) / 2);
  const y = Math.round((H - h) / 2);
  framed(ctx, x, y, w, h);
  drawTextCentred(ctx, title, W / 2, y + 8, INK);
  lines.forEach((line, i) => drawTextCentred(ctx, line, W / 2, y + 21 + i * 10, DIM));
  return button(ctx, id, label, W / 2, y + h - 15 - 8);
};

export const buttonAt = (b: Button | null, x: number, y: number) =>
  b !== null && x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h;