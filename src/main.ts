// The ride: a canvas of 240 by 135 pixels blown up to fill the window. One thing to do is choose a lane, and
// another is choose how fast to go. Everything the player reads is drawn in the same pixels as the world, by
// src/ui.ts and src/font.ts.

import { H, W } from './pixels';
import { drawTextShadowed } from './font';
import { DAMP_TOP, LANES, PATH_TOP, drawBank, drawPath, drawReeds, drawSky, drawWater, unfan } from './scenery';
import { drawHorizon, drawLandmarks, drawMiddle, drawView } from './city';
import { drawRider } from './rider';
import { KIND_WORD, SPEED, STAGES, Track, drawThing } from './world';
import { SPEED_MAX, SPEED_MIN, drawCoins, drawEnd, drawHearts, drawHud, drawKeys, drawMenu, drawSignpost, drawSpeed, keyAt, menuDotAt, menuGoAt, spotAt } from './ui';
import type { Spot } from './ui';

const RIDER_X = 84;
const M_PER_PX = 0.05; // how much of the real promenade one pixel of the picture stands for
const KMH_AT_ONE = 18; // what the lever reads at its middle: an unhurried ride along a bulwar
const LANE_TIME = 0.34; // seconds to slide from one lane to the next: a glide, not a jolt
const STEP_KMH = 1;
const LIVES = 3; // feathers to start with
const MAX_LIVES = 5; // and how many a purse of coins can buy
const COINS_PER_FEATHER = 100;

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

const css = document.createElement('style');
css.textContent = `
  html, body { margin: 0; height: 100%; overflow: hidden; background: #0e131a; }
  body { display: grid; place-items: center; }
  #app { position: relative; }
  canvas { display: block; image-rendering: pixelated; touch-action: none; }
  #turn { display: none; position: absolute; top: 100%; left: 0; right: 0; margin-top: 12px; text-align: center; color: #77848f; font: 12px/1.4 system-ui, sans-serif; }
  @media (orientation: portrait) and (pointer: coarse) { #turn { display: block; } }
`;
document.head.append(css);

const canvas = document.createElement('canvas');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');
if (ctx === null) throw new Error('The canvas would not start');
app.append(canvas);

// The ride is wide and a phone held upright is tall, so upright it can only ever be a strip however the
// picture is scaled. This asks for the phone to be turned; the media query above shows it on touch screens
// held upright and nowhere else. It is page chrome, like the badge, and not part of the picture.
const turn = document.createElement('div');
turn.id = 'turn';
turn.textContent = 'Turn your phone sideways for the full picture';
app.append(turn);

// Fill the window rather than snap to whole multiples of the little picture. A whole-number scale is crisp,
// but on a phone it lands on 1x or 2x and the ride becomes a stamp in the middle of the screen; a fractional
// scale costs a hair of evenness between pixels, which `image-rendering: pixelated` keeps barely visible, and
// buys a picture that actually fills the phone.
const fit = () => {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
};
fit();
window.addEventListener('resize', fit);

const params = new URLSearchParams(location.search);
// A practice ride: bumps still flash and still bounce, but no heart is spent. For the screenshots and for
// anyone who wants the promenade without the score.
const FREE = params.get('free') !== null;
const clampStage = (n: number) => Math.min(STAGES.length - 1, Math.max(0, Math.round(n)));
const track = new Track();

type Phase = 'menu' | 'riding' | 'over';

const ride = {
  phase: 'menu' as Phase,
  time: 0,
  distance: 0,
  from: 0,
  chosen: clampStage(Number(params.get('stage') ?? 0)),
  kmh: KMH_AT_ONE,
  spin: 0,
  lane: 1,
  from_: 1,
  to: 1,
  tween: 1, // 1 means "standing still in a lane"
  y: LANES[1] ?? 103,
  hop: 0,
  lean: 0,
  lives: LIVES,
  flash: 0,
  coins: 0,
  collected: 0,
  bumps: 0,
  cause: '',
};

// For the checks in research/touch-check.mjs, the way &t and &free are for the screenshots: ?hook puts the
// ride on window so a test can say what a tap did to it, rather than guessing from pixels.
if (params.has('hook')) Object.assign(window, { ride });

// Words that float up off the picture when something happens: a coin taken, a bump felt, a feather bought.
// They are the difference between "the run ended" and "the run ended because of that pothole".
type Pop = { text: string; x: number; y: number; t: number; ink: string };
const pops: Pop[] = [];
const pop = (text: string, x: number, y: number, ink: string) => {
  pops.push({ text, x, y, t: 1, ink });
  if (pops.length > 6) pops.shift();
};

const kmNow = () => ((ride.distance - ride.from) * M_PER_PX) / 1000;
const pace = () => ride.kmh / KMH_AT_ONE;

const start = () => {
  ride.from = STAGES[clampStage(ride.chosen)]?.from ?? 0;
  ride.distance = ride.from;
  ride.time = 0;
  ride.lane = 1;
  ride.from_ = 1;
  ride.to = 1;
  ride.tween = 1;
  ride.y = LANES[1] ?? 103;
  ride.hop = 0;
  ride.lean = 0;
  ride.lives = LIVES;
  ride.flash = 0;
  ride.coins = 0;
  ride.collected = 0;
  ride.bumps = 0;
  ride.cause = '';
  pops.length = 0;
  track.reset(ride.from);
  ride.phase = 'riding';
};

const steer = (step: number) => {
  if (ride.phase !== 'riding') return;
  const next = Math.min(LANES.length - 1, Math.max(0, ride.lane + step));
  if (next === ride.lane) return;
  ride.from_ = ride.lane;
  ride.to = next;
  ride.lane = next;
  ride.tween = 0;
};

const lever = (step: number) => {
  if (ride.phase !== 'riding') return;
  ride.kmh = Math.min(SPEED_MAX, Math.max(SPEED_MIN, Math.round((ride.kmh + step) / STEP_KMH) * STEP_KMH));
};

const ease = (t: number) => t * t * (3 - 2 * t);

// Which place is chosen on the menu. Every arrow does it, in whichever direction it points: a row of dots is a
// line, and a line is walked both ways.
const choose = (by: number) => {
  ride.chosen = (ride.chosen + by + STAGES.length) % STAGES.length;
};

// One step of the world. Split out so a screenshot can fast-forward: ?play&t=18 draws the ride as it was at
// eighteen seconds, which is how the checks and the preview picture are made.
const advance = (dt: number) => {
  if (ride.phase !== 'riding') return;
  ride.time += dt;
  ride.distance += SPEED * pace() * dt;
  ride.spin += dt * 4.2 * pace();
  ride.flash = Math.max(0, ride.flash - dt);
  track.update(ride.distance + W + 40);

  // Coins are taken, not dodged: a hundred of them buy a feather back, up to five. A bump costs a feather,
  // and the card at the end says which one took the last.
  for (const thing of track.things) {
    if (thing.bumped || thing.lane !== ride.lane) continue;
    // The thing is drawn through the fan, so it meets the rider where the fan puts it, not where its own x is;
    // and a big bin takes up more of the path than a small cone does, so the window grows with it.
    const where = unfan(RIDER_X, LANES[thing.lane] ?? 103);
    if (Math.abs(thing.x - ride.distance - where) > 4 + 7 * thing.size) continue;
    thing.bumped = true;
    if (thing.kind === 'coin') {
      ride.coins += 1;
      ride.collected += 1;
      ride.hop = 2;
      pop('+1', RIDER_X + 20, ride.y - 30, '#f6d894');
      if (ride.coins >= COINS_PER_FEATHER) {
        if (ride.lives < MAX_LIVES) {
          ride.coins -= COINS_PER_FEATHER;
          ride.lives += 1;
          pop('EXTRA FEATHER!', W / 2 - 30, 44, '#ff9384');
        } else {
          ride.coins = COINS_PER_FEATHER; // five feathers is five: the purse waits
        }
      }
      continue;
    }
    ride.hop = 5;
    ride.bumps += 1;
    ride.cause = KIND_WORD[thing.kind] ?? 'A BUMP';
    pop('BUMP!', RIDER_X - 6, ride.y - 48, '#ff9384');
    if (!FREE) ride.lives -= 1;
    ride.flash = 0.6;
    if (ride.lives <= 0) ride.phase = 'over';
  }
};

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'ArrowUp' || key === 'w' || key === 'W') {
    event.preventDefault();
    if (ride.phase === 'menu') choose(-1);
    else if (ride.phase === 'over') start();
    else steer(-1);
  } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
    event.preventDefault();
    if (ride.phase === 'menu') choose(1);
    else if (ride.phase === 'riding') steer(1);
  } else if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
    event.preventDefault();
    if (ride.phase === 'menu') choose(-1);
    else lever(-STEP_KMH);
  } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
    event.preventDefault();
    if (ride.phase === 'menu') choose(1);
    else lever(STEP_KMH);
  } else if (key === ' ' || key === 'Enter') {
    event.preventDefault();
    if (ride.phase !== 'riding') start();
  }
});

// Where the pointer is, in the little world's own pixels.
const at = (event: PointerEvent) => {
  const box = canvas.getBoundingClientRect();
  return { x: ((event.clientX - box.left) / box.width) * W, y: ((event.clientY - box.top) / box.height) * H };
};

// With a finger the outer fifth of the picture on each side is speed as well: a tap on the left slows the
// ride and a tap on the right speeds it up, wide enough for a thumb to hit without aiming at the little
// arrows in the corner. The arrows do what they say for every pointer, though, so the corner is the legend
// and the edges are how a finger actually uses it.
const SPEED_EDGE = Math.round(W * 0.2);

let held = false;
let endSpot: Spot | null = null;
canvas.addEventListener('pointerdown', (event) => {
  const spot = at(event);
  const key = keyAt(spot.x, spot.y);
  if (ride.phase === 'menu') {
    if (key === 'up' || key === 'left') choose(-1);
    else if (key === 'down' || key === 'right') choose(1);
    else {
      const dot = menuDotAt(spot.x, spot.y, STAGES.length);
      if (dot >= 0) ride.chosen = dot;
      else if (menuGoAt(spot.y)) start();
    }
    return;
  }
  if (ride.phase === 'over') {
    if (spotAt(endSpot, spot.x, spot.y)) start();
    return;
  }
  if (key === 'up') steer(-1);
  else if (key === 'down') steer(1);
  else if (key === 'left') lever(-STEP_KMH);
  else if (key === 'right') lever(STEP_KMH);
  else if (event.pointerType === 'touch' && spot.x < SPEED_EDGE) lever(-STEP_KMH);
  else if (event.pointerType === 'touch' && spot.x > W - SPEED_EDGE) lever(STEP_KMH);
  else {
    held = true;
    if (spot.y < (PATH_TOP + DAMP_TOP) / 2) steer(-1);
    else steer(1);
  }
});
canvas.addEventListener('pointerup', () => {
  held = false;
});
canvas.addEventListener('pointercancel', () => {
  held = false;
});
canvas.addEventListener('pointermove', (event) => {
  if (!held) return;
  const spot = at(event);
  if (spot.y < (PATH_TOP + DAMP_TOP) / 2) steer(-1);
  else steer(1);
});

if (params.get('play') !== null) {
  const wanted = Number(params.get('kmh') ?? KMH_AT_ONE);
  ride.kmh = Math.min(SPEED_MAX, Math.max(SPEED_MIN, wanted));
  start();
  // Which of the three lanes to start in. Nothing on the page uses it; it is here so the three lanes can be
  // photographed side by side and checked that they read as three places rather than as one.
  const lane = Number(params.get('lane') ?? 1);
  if (lane >= 0 && lane < LANES.length) {
    ride.lane = lane;
    ride.to = lane;
    ride.from_ = lane;
    ride.tween = 1;
    ride.y = LANES[lane] ?? 103;
  }
}

const warm = Number(params.get('t') ?? 0);
for (let i = 0; i < Math.round(warm * 60); i++) advance(1 / 60);

let last = performance.now();
const frame = (now: number) => {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  advance(dt);

  if (ride.tween < 1) {
    ride.tween = Math.min(1, ride.tween + dt / LANE_TIME);
    const from = LANES[ride.from_] ?? 103;
    const to = LANES[ride.to] ?? 103;
    ride.y = from + (to - from) * ease(ride.tween);
    ride.lean = Math.sin(ride.tween * Math.PI) * (ride.to > ride.from_ ? 1 : -1);
  } else {
    ride.y = LANES[ride.lane] ?? 103;
    ride.lean += (0 - ride.lean) * Math.min(1, dt * 8);
  }
  ride.hop = Math.max(0, ride.hop - dt * 14);

  drawSky(ctx, now / 1000, ride.distance);
  drawHorizon(ctx, ride.distance);
  drawMiddle(ctx, ride.distance);
  const passing = drawLandmarks(ctx, ride.distance);
  drawView(ctx, ride.distance);
  drawBank(ctx, ride.distance);
  drawPath(ctx, ride.distance);

  for (const thing of track.things) drawThing(ctx, thing, thing.x - ride.distance, ride.time);

  // The menu goes down before the bird, so the pelican rides in front of it rather than being cut in half by it.
  if (ride.phase === 'menu') drawMenu(ctx, STAGES.map((stage) => stage.name), ride.chosen);
  drawRider(ctx, RIDER_X, ride.y, ride.spin, ride.hop, ride.lean);
  drawWater(ctx, now / 1000, ride.distance);
  drawReeds(ctx, ride.distance, now / 1000);

  for (let i = pops.length - 1; i >= 0; i--) {
    const p = pops[i];
    if (p === undefined) continue;
    p.t -= dt * 1.1;
    p.y -= dt * 9;
    if (p.t <= 0) pops.splice(i, 1);
    else drawTextShadowed(ctx, p.text, Math.round(p.x), Math.round(p.y), p.ink);
  }

  if (ride.phase === 'riding') {
    drawHud(ctx, kmNow());
    drawHearts(ctx, ride.lives, Math.max(LIVES, ride.lives), ride.flash);
    drawCoins(ctx, ride.coins);
    drawSpeed(ctx, ride.kmh);
    if (passing !== null) drawSignpost(ctx, passing.name, passing.near);
  } else if (ride.phase === 'over') {
    endSpot = drawEnd(ctx, kmNow(), {
      cause: `THE LAST BUMP WAS ${ride.cause || 'A BUMP'}`,
      bumps: ride.bumps,
      coins: ride.collected,
    });
  }
  drawKeys(ctx);

  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);
