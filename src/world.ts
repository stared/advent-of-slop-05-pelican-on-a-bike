// What is on the path, and where. The path is generated as you ride, so the same code will carry the whole
// route later: a stage is just a stretch of the world with a name and its own mix of things to ride around.

import { LANES, depth } from './scenery';
import { rect, seeded, sprite } from './pixels';

export const SPEED = 100; // pixels per second at the middle of the lever, which is 18 km/h: see M_PER_PX in main.ts

export type Kind = 'cone' | 'puddle' | 'pigeon' | 'bin' | 'hole' | 'scooter' | 'coin';

export type Thing = {
  kind: Kind;
  lane: number;
  x: number; // distance along the path, in world pixels
  bumped: boolean;
};

export type Stage = {
  name: string; // what the start menu calls it
  from: number; // where it starts, in world pixels along the promenade
  things: Kind[];
};

// The start menu, and the shape of the ride later on. Seven of them, all of them real places on the left bank
// with the coordinates in research/data/landmarks.json and research/data/west-bank-paths.json behind them,
// listed by `uv run research/spots.py`, which sorts everything on that bank from south to north.
//
// `from` is where each one begins along the promenade, in world pixels: the straight-line distance from the
// first place to this one, at the 5 cm to the pixel the page rides on (M_PER_PX in main.ts). Straight lines cut
// the bends of the bank, so these are a little short of the promenade itself; the order and the rough spacing
// are the real ones, and the odometer starts at zero wherever you choose to begin.
//
// The further north you start, the more the path has to ride around.
export const STAGES: Stage[] = [
  { name: 'GRZYMALA-SIEDLECKIEGO', from: 0, things: ['cone', 'puddle', 'pigeon'] }, // 52.24022 21.03274, the bulwar just south of the science centre
  { name: 'KOPERNIK', from: 6664, things: ['cone', 'puddle', 'pigeon', 'hole'] }, // 52.24185 21.02864, Centrum Nauki Kopernik
  { name: 'BULWAR PATTONA', from: 8221, things: ['cone', 'puddle', 'pigeon', 'hole', 'bin'] }, // 52.24250 21.02906
  { name: 'SKWER CUBRY', from: 10754, things: ['cone', 'puddle', 'pigeon', 'bin', 'hole'] }, // 52.24273 21.02724, the square named for the cyclist Cubra
  { name: 'OGROD BUW', from: 15210, things: ['puddle', 'pigeon', 'bin', 'hole', 'scooter'] }, // 52.24340 21.02416, the lower garden of the university library
  { name: 'KLADKA ABAKANOWICZ', from: 22893, things: ['cone', 'puddle', 'pigeon', 'bin', 'hole', 'scooter'] }, // 52.24667 21.02596, the footbridge of 2024
  { name: 'SLASKO BRIDGE', from: 30819, things: ['cone', 'puddle', 'pigeon', 'bin', 'hole', 'scooter'] }, // 52.24926 21.02197, Most Śląsko-Dąbrowski
];

// What to call each thing on the end card, so the player knows what took the last feather.
export const KIND_WORD: Record<Kind, string> = {
  cone: 'A CONE',
  puddle: 'A PUDDLE',
  pigeon: 'A PIGEON',
  bin: 'A LITTER BIN',
  hole: 'A POTHOLE',
  scooter: 'A SCOOTER',
  coin: '',
};

const SHADOW = 'rgba(20, 30, 40, 0.22)';

const CONE = [
  '.kk.',
  'kwwk',
  'kkkk',
  'kwwk',
  'kkkk',
  'KKKK',
];
const CAGE = { k: '#e8703a', K: '#b8501f', w: '#f2f2ee' };

const PIGEON = [
  '..gg..',
  '.gggg.',
  'ogggeo',
  'ggggg.',
  '.ggg..',
  '..r.r.',
];
const DOVE = { g: '#9aa4ad', o: '#6d7681', e: '#22262b', r: '#c9713f' };

const INKS: Record<Kind, Record<string, string>> = {
  cone: CAGE,
  pigeon: DOVE,
  puddle: {},
  bin: {},
  hole: {},
  scooter: {},
  coin: {},
};
void INKS;

// A municipal litter bin: a tapered can, a lid that overhangs it, a slot in the lid, and the light coming off
// its left because the sun is going down in the west, which is the way we are looking.
const bin = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  const top = y - 11 * s;
  rect(ctx, x + s, top, 7 * s, 11 * s, '#4a6153'); // the can, a shade narrower than its lid
  rect(ctx, x + s, top, s, 11 * s, '#5f7a68'); // lit down the left
  rect(ctx, x + 7 * s, top, 2 * s, 11 * s, '#3a4d42'); // and in shadow down the right
  for (let i = 1; i < 4; i++) rect(ctx, x + (1 + i * 2) * s, top + 2 * s, s, 7 * s, '#3a4d42'); // the ribs
  rect(ctx, x, top - 2 * s, 9 * s, 2 * s, '#33443b'); // the lid, overhanging on both sides
  rect(ctx, x, top - 2 * s, 9 * s, s, '#546d5d'); // and catching the light along its top
  rect(ctx, x + 3 * s, top - 3 * s, 3 * s, s, '#33443b'); // the slot
};

const scooter = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  rect(ctx, x, y - 3 * s, 16 * s, 2 * s, '#3f454c');
  rect(ctx, x + 14 * s, y - 14 * s, 2 * s, 12 * s, '#3f454c');
  rect(ctx, x + 12 * s, y - 15 * s, 6 * s, 2 * s, '#c0392b');
  rect(ctx, x + 1 * s, y - 1 * s, 3 * s, 3 * s, '#2c2f36');
  rect(ctx, x + 13 * s, y - 1 * s, 3 * s, 3 * s, '#2c2f36');
};

const puddle = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  const w = 16 * s;
  rect(ctx, x + 2 * s, y - 2 * s, w - 4 * s, 4 * s, '#4a86ad');
  rect(ctx, x, y - 1 * s, w, 2 * s, '#4a86ad');
  rect(ctx, x + 4 * s, y - 1 * s, 5 * s, 1 * s, '#8fc7e2');
};

const hole = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  const w = Math.round(14 * s);
  rect(ctx, x, y - 2 * s, w, 4 * s, '#bcb5a6'); // the chamfered lip of the pothole, pale against the pit
  rect(ctx, x + 1 * s, y - 1 * s, w - 2 * s, 3 * s, '#33363b'); // the pit itself
  rect(ctx, x + 3 * s, y, w - 6 * s, 2 * s, '#24272c'); // deeper still in the middle
  rect(ctx, x + 2 * s, y - 1 * s, 4 * s, 1 * s, '#8fc7e2'); // a little rainwater lying in it
};

// A coin, turning: its width is the cosine of where it is along the path, so the nearer it comes the more it
// seems to spin, and the glint runs round its face. Gold against grey paving is the whole point; nothing here
// needs explaining twice.
const coin = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, phase: number) => {
  const wide = Math.max(1, Math.round(Math.abs(Math.cos(phase)) * 6 * s));
  const left = Math.round(x + 3 * s - wide / 2);
  const top = Math.round(y - 10 * s);
  const h = Math.round(6 * s);
  const edge = wide >= 4 * s ? Math.max(1, Math.round(s)) : 0; // the corners come off, so it is a coin and not a brick
  rect(ctx, left + edge, top, wide - edge * 2, h, '#d9a441');
  rect(ctx, left, top + edge, wide, h - edge * 2, '#d9a441');
  rect(ctx, left + edge, top, wide - edge * 2, Math.max(1, Math.round(s)), '#f6d894'); // the light on its rim
  rect(ctx, left + edge, top + h - Math.max(1, Math.round(s)), wide - edge * 2, Math.max(1, Math.round(s)), '#8f6a2a'); // and the shade under it
  if (wide >= 5 * s) rect(ctx, left + Math.round(s), top + 2 * Math.round(s), Math.max(1, Math.round(s)), 2 * Math.round(s), '#f6d894'); // the glint
};

export const drawThing = (ctx: CanvasRenderingContext2D, thing: Thing, x: number) => {
  const lane = thing.lane;
  const s = depth(LANES[lane] ?? 155); // the nearer the lane, the bigger the thing
  const y = LANES[lane] ?? 155;
  if (thing.kind === 'cone') {
    rect(ctx, x - 4 * s, y - 1, 12 * s, 2, SHADOW);
    sprite(ctx, CONE, INKS.cone, x, y - 6 * s);
  } else if (thing.kind === 'pigeon') {
    rect(ctx, x - 2 * s, y - 1, 10 * s, 2, SHADOW);
    sprite(ctx, PIGEON, INKS.pigeon, x, y - 6 * s);
  } else if (thing.kind === 'coin') {
    if (thing.bumped) return; // taken: gone from the path, not merely counted
    coin(ctx, x, y, s, thing.x * 0.12);
  } else if (thing.kind === 'puddle') puddle(ctx, x, y, s);
  else if (thing.kind === 'hole') hole(ctx, x, y, s);
  else if (thing.kind === 'bin') {
    rect(ctx, x - 2 * s, y - 1, 13 * s, 2, SHADOW);
    bin(ctx, x, y, s);
  } else {
    rect(ctx, x - 2 * s, y - 1, 20 * s, 2, SHADOW);
    scooter(ctx, x, y, s);
  }
};

// Things are handed out as the path unrolls, never less than a breath apart, and never blocking every lane
// at once: there is always somewhere to be.
export class Track {
  readonly things: Thing[] = [];
  private seed: number;
  private roll!: () => number;
  private next!: number;
  // Both are given a value by reset(), which the constructor calls.

  constructor(seed = 20261205) {
    this.seed = seed;
    this.reset();
  }

  // The same promenade every time, for as many rides as anyone wants — but a different one from each start.
  reset(from = 0) {
    this.roll = seeded(this.seed + from);
    this.next = from + 420; // a little runway before the first thing to swerve around
    this.things.length = 0;
  }

  stageAt(distance: number): Stage {
    let found = STAGES[0];
    if (found === undefined) throw new Error('No stage covers the start of the ride');
    for (const stage of STAGES) if (distance >= stage.from) found = stage;
    return found;
  }

  // Fill the world up to `until`, and throw away what has gone by behind.
  update(until: number) {
    while (this.next < until) {
      const stage = this.stageAt(this.next);
      const lane = Math.floor(this.roll() * LANES.length);
      this.things.push({ kind: stage.things[Math.floor(this.roll() * stage.things.length)] ?? 'cone', lane, x: this.next, bumped: false });
      if (this.roll() < 0.22) {
        const other = (lane + 1 + Math.floor(this.roll() * (LANES.length - 1))) % LANES.length;
        this.things.push({ kind: stage.things[Math.floor(this.roll() * stage.things.length)] ?? 'cone', lane: other, x: this.next + 6, bumped: false });
      }
      // A trail of coins now and then, in a lane of its own, laid out past the thing just spawned so the trail
      // is a reward for weaving rather than a tax on it.
      if (this.roll() < 0.55) {
        const lane = Math.floor(this.roll() * LANES.length);
        const count = 5 + Math.floor(this.roll() * 4);
        for (let i = 0; i < count; i++) this.things.push({ kind: 'coin', lane, x: this.next + 40 + i * 15, bumped: false });
      }
      // A breath between things: two to four seconds of clear path at an unhurried pace, so the ride stays
      // a ride and not a test of reflexes.
      this.next += 220 + this.roll() * 180;
    }
    while (this.things.length > 0 && (this.things[0]?.x ?? 0) < until - 400) this.things.shift();
  }
}