// The little world is 320 by 180 pixels, drawn one pixel at a time and then blown up. Everything here is about
// putting single pixels down without much fuss.

export const W = 320;
export const H = 180;

// One colour per character in the sprite maps below. A dot is left alone, so shapes keep their holes.
export type Ink = Record<string, string>;

export const rect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, ink: string) => {
  ctx.fillStyle = ink;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

// A sprite, row by row. `flip` mirrors it, which is how the pelican turns around.
export const sprite = (
  ctx: CanvasRenderingContext2D,
  art: readonly string[],
  ink: Ink,
  x: number,
  y: number,
  flip = false,
) => {
  const left = Math.round(x);
  const top = Math.round(y);
  for (let row = 0; row < art.length; row++) {
    const line = art[row] ?? '';
    for (let col = 0; col < line.length; col++) {
      const colour = ink[flip ? (line[line.length - 1 - col] ?? ' ') : (line[col] ?? ' ')];
      if (colour === undefined) continue;
      ctx.fillStyle = colour;
      ctx.fillRect(left + col, top + row, 1, 1);
    }
  }
};

// Same again, but drawn at a whole-number size, for the things that should look bigger the closer they are.
export const spriteScaled = (
  ctx: CanvasRenderingContext2D,
  art: readonly string[],
  ink: Ink,
  x: number,
  y: number,
  scale: number,
  flip = false,
) => {
  const left = Math.round(x);
  const top = Math.round(y);
  for (let row = 0; row < art.length; row++) {
    const line = art[row] ?? '';
    for (let col = 0; col < line.length; col++) {
      const colour = ink[flip ? (line[line.length - 1 - col] ?? ' ') : (line[col] ?? ' ')];
      if (colour === undefined) continue;
      ctx.fillStyle = colour;
      ctx.fillRect(left + col * scale, top + row * scale, scale, scale);
    }
  }
};

// A flat-topped hill of pixels, used for the far bank and for the reeds in front.
export const bump = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  base: number,
  width: number,
  height: number,
  ink: string,
) => {
  for (let i = 0; i < width; i++) {
    const t = (i - width / 2) / (width / 2);
    const rise = Math.round(height * Math.sqrt(Math.max(0, 1 - t * t)));
    rect(ctx, cx - width / 2 + i, base - rise, 1, rise, ink);
  }
};

// The same random numbers every time, so the skyline does not reshuffle while you ride.
export const seeded = (seed: number): (() => number) => {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
};

export const choose = <T,>(roll: () => number, list: readonly T[]): T =>
  list[Math.floor(roll() * list.length)] as T;

// Somewhere between two colours, for the sky and for the water.
export const mix = (from: string, to: string, amount: number): string => {
  const t = Math.min(1, Math.max(0, amount));
  const step = (at: number) =>
    Math.round(Number.parseInt(from.slice(at, at + 2), 16) + (Number.parseInt(to.slice(at, at + 2), 16) - Number.parseInt(from.slice(at, at + 2), 16)) * t)
      .toString(16)
      .padStart(2, '0');
  return `#${step(1)}${step(3)}${step(5)}`;
};