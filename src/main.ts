// The ride: a canvas of 240 by 135 pixels blown up to fill the window, and one thing to do — choose a lane.
// Everything the player reads is drawn in the same pixels as the world, by src/ui.ts and src/font.ts.

import { H, W } from './pixels';
import { LANES, drawBank, drawPath, drawReeds, drawSky, drawSkyline, drawWater } from './scenery';
import { drawRider } from './rider';
import { RUN_SECONDS, SPEED, Track, drawThing } from './world';
import { buttonAt, drawHud, drawHint, drawPanel } from './ui';
import type { Button } from './ui';

const RIDER_X = 84;
const TOTAL_KM = 2.5; // the real stretch of the left bank this ride covers, Śląsko-Dąbrowski to Poniatowski
const LANE_TIME = 0.34; // seconds to slide from one lane to the next: a glide, not a jolt

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

const css = document.createElement('style');
css.textContent = `
  html, body { margin: 0; height: 100%; overflow: hidden; background: #0e131a; }
  body { display: grid; place-items: center; }
  #app { position: relative; }
  canvas { display: block; image-rendering: pixelated; touch-action: none; }
`;
document.head.append(css);

const canvas = document.createElement('canvas');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');
if (ctx === null) throw new Error('The canvas would not start');
app.append(canvas);

const fit = () => {
  const scale = Math.max(1, Math.min(Math.floor(window.innerWidth / W), Math.floor(window.innerHeight / H)));
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
};
fit();
window.addEventListener('resize', fit);

const track = new Track();

type Phase = 'welcome' | 'riding' | 'over';

const ride = {
  phase: 'welcome' as Phase,
  time: 0,
  distance: 0,
  spin: 0,
  lane: 1,
  from: 1,
  to: 1,
  tween: 1, // 1 means "standing still in a lane"
  y: LANES[1] ?? 106,
  hop: 0,
  lean: 0,
};

const kmNow = () => (TOTAL_KM * ride.time) / RUN_SECONDS;

const start = () => {
  ride.phase = 'riding';
};

const reset = () => {
  ride.time = 0;
  ride.distance = 0;
  ride.lane = 1;
  ride.from = 1;
  ride.to = 1;
  ride.tween = 1;
  ride.y = LANES[1] ?? 106;
  ride.hop = 0;
  ride.lean = 0;
  track.things.length = 0;
  track.reset();
  start();
};

const steer = (step: number) => {
  if (ride.phase !== 'riding') return;
  const next = Math.min(LANES.length - 1, Math.max(0, ride.lane + step));
  if (next === ride.lane) return;
  ride.from = ride.lane;
  ride.to = next;
  ride.lane = next;
  ride.tween = 0;
};

const ease = (t: number) => t * t * (3 - 2 * t);

const panelButton = (): Button | null => {
  if (ride.phase === 'welcome') {
    return drawPanel(ctx, 'go', 'PELICAN ON A BIKE',
      ['THREE LANES UNDER KOPERNIK.', 'THE RIVER IS ON THE LEFT.', 'UP AND DOWN TO CHANGE ONE.'], 'ROLL OUT');
  }
  if (ride.phase === 'over') {
    return drawPanel(ctx, 'again', 'END OF THE PROMENADE',
      [`YOU RODE ${kmNow().toFixed(2)} KM ALONG THE`, 'WESTERN BANK. THE REST OF', 'THE RIVER IS STILL TO COME.'], 'RIDE AGAIN');
  }
  return null;
};

window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') {
    event.preventDefault();
    if (ride.phase === 'welcome') start();
    else if (ride.phase === 'over') reset();
    else steer(-1);
  } else if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') {
    event.preventDefault();
    if (ride.phase === 'riding') steer(1);
  } else if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    if (ride.phase === 'welcome') start();
    else if (ride.phase === 'over') reset();
  }
});

// Where the pointer is, in the little world's own pixels.
const at = (event: PointerEvent) => {
  const box = canvas.getBoundingClientRect();
  return { x: ((event.clientX - box.left) / box.width) * W, y: ((event.clientY - box.top) / box.height) * H };
};

let held = false;
canvas.addEventListener('pointerdown', (event) => {
  const spot = at(event);
  const button = panelButton();
  if (button !== null && buttonAt(button, spot.x, spot.y)) {
    if (button.id === 'go') start();
    else reset();
    return;
  }
  if (ride.phase !== 'riding') return;
  held = true;
  steer(spot.y < H / 2 ? -1 : 1);
});
canvas.addEventListener('pointerup', () => {
  held = false;
});
canvas.addEventListener('pointermove', (event) => {
  if (!held) return;
  const spot = at(event);
  steer(spot.y < H / 2 ? -1 : 1);
});

const params = new URLSearchParams(location.search);
if (params.get('play') === null) ride.phase = 'welcome';
else ride.phase = 'riding';

// One step of the world. Split out so a screenshot can fast-forward: ?play&t=18 draws the ride as it was
// at eighteen seconds, which is how the preview picture and the checks below are made.
const advance = (dt: number) => {
  if (ride.phase !== 'riding') return;
  ride.time += dt;
  ride.distance += SPEED * dt;
  ride.spin += dt * 4.2;
  track.update(ride.distance + W + 40);
  if (ride.time >= RUN_SECONDS) ride.phase = 'over';
};

const warm = Number(params.get('t') ?? 0);
for (let i = 0; i < Math.round(warm * 60); i++) advance(1 / 60);

let last = performance.now();
const frame = (now: number) => {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  advance(dt);

  if (ride.tween < 1) {
    ride.tween = Math.min(1, ride.tween + dt / LANE_TIME);
    const from = LANES[ride.from] ?? 106;
    const to = LANES[ride.to] ?? 106;
    ride.y = from + (to - from) * ease(ride.tween);
    ride.lean = Math.sin(ride.tween * Math.PI) * (ride.to > ride.from ? 1 : -1);
  } else {
    ride.y = LANES[ride.lane] ?? 106;
    ride.lean += (0 - ride.lean) * Math.min(1, dt * 8);
  }
  ride.hop = Math.max(0, ride.hop - dt * 14);

  drawSky(ctx, now / 1000, ride.distance);
  drawSkyline(ctx, ride.distance);
  drawWater(ctx, now / 1000, ride.distance);
  drawBank(ctx, ride.distance);
  drawPath(ctx, ride.distance);

  for (const thing of track.things) {
    drawThing(ctx, thing, thing.x - ride.distance);
    if (ride.phase === 'riding' && thing.lane === ride.lane && !thing.bumped && Math.abs(thing.x - ride.distance - RIDER_X) < 6) {
      thing.bumped = true;
      ride.hop = 5;
    }
  }

  drawRider(ctx, RIDER_X, ride.y, ride.spin, ride.hop, ride.lean);
  drawReeds(ctx, ride.distance, now / 1000);

  if (ride.phase === 'riding') {
    drawHud(ctx, kmNow(), TOTAL_KM);
    drawHint(ctx, '↑↓ CHANGE LANE');
  } else {
    panelButton();
  }

  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);